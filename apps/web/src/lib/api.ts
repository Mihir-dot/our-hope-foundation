import { getAccessToken, setAccessToken } from './auth-token';
import type { ApiMeta, SessionUser } from './types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:4000/api/v1';

/** Longer TTL = fewer API roundtrips on soft-nav (CMS revalidate still clears tags). */
const DEFAULT_REVALIDATE = process.env.NODE_ENV === 'development' ? 120 : 180;

type Success<T> = { data: T; meta?: ApiMeta };

type CacheEntry = {
  expires: number;
  value: unknown;
  tags: string[];
};

const memoryCache = new Map<string, CacheEntry>();
const tagIndex = new Map<string, Set<string>>();
const inflight = new Map<string, Promise<Success<unknown> | null>>();

function remember(key: string, value: unknown, revalidate: number, tags: string[]) {
  if (revalidate <= 0) return;
  const prev = memoryCache.get(key);
  if (prev) {
    for (const tag of prev.tags) tagIndex.get(tag)?.delete(key);
  }
  memoryCache.set(key, {
    expires: Date.now() + revalidate * 1000,
    value,
    tags,
  });
  for (const tag of tags) {
    const set = tagIndex.get(tag) ?? new Set<string>();
    set.add(key);
    tagIndex.set(tag, set);
  }
}

function readMemory<T>(key: string): Success<T> | null | undefined {
  const hit = memoryCache.get(key);
  if (!hit) return undefined;
  if (hit.expires <= Date.now()) {
    memoryCache.delete(key);
    for (const tag of hit.tags) tagIndex.get(tag)?.delete(key);
    return undefined;
  }
  return hit.value as Success<T> | null;
}

export function invalidateServerFetchCache(tags?: string[]) {
  if (!tags?.length) {
    memoryCache.clear();
    tagIndex.clear();
    return;
  }
  for (const tag of tags) {
    const keys = tagIndex.get(tag);
    if (!keys) continue;
    for (const key of keys) {
      const entry = memoryCache.get(key);
      memoryCache.delete(key);
      if (entry) {
        for (const other of entry.tags) {
          if (other === tag) continue;
          tagIndex.get(other)?.delete(key);
        }
      }
    }
    tagIndex.delete(tag);
  }
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function apiUrl(path: string) {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const suffix = path.startsWith('/') ? path : `/${path}`;
  if (typeof window === 'undefined') return `${API_URL}${suffix}`;
  try {
    const configured = new URL(API_URL, window.location.origin);
    if (configured.host === window.location.host) return `${API_URL.replace(/\/$/, '')}${suffix}`;
  } catch {
    // Fall through to the same-origin proxy.
  }
  // Browser calls go through /api/v1 so the refresh cookie is set on this origin.
  // Next middleware on :3000 cannot see a cookie stored for the API on :4000.
  return `/api/v1${suffix}`;
}

async function readBody<T>(res: Response): Promise<Success<T>> {
  const text = await res.text();
  let json: { success?: boolean; data?: T; meta?: ApiMeta; error?: { message?: string; details?: unknown } } = {};
  if (text) {
    try {
      json = JSON.parse(text) as typeof json;
    } catch {
      throw new ApiError('The server returned an unexpected response', res.status);
    }
  }
  if (!res.ok || json.success === false) {
    throw new ApiError(json.error?.message || 'Something went wrong', res.status, json.error?.details);
  }
  return { data: json.data as T, meta: json.meta };
}

const FIELD_LABELS: Record<string, string> = {
  slug: 'Web address',
  title: 'Title',
  name: 'Name',
  email: 'Email address',
  password: 'Password',
  message: 'Message',
  startAt: 'Start date and time',
  endAt: 'End date and time',
  onlineUrl: 'Online meeting link',
  externalUrl: 'External link',
  capacity: 'Capacity',
  transcript: 'Transcript',
};

function friendlyFieldError(field: string, raw: string) {
  const label = FIELD_LABELS[field] || field;
  if (field === 'slug' && raw.toLowerCase().includes('invalid')) {
    return `${label}: Use only lowercase letters, numbers, and hyphens (for example, understanding-autism).`;
  }
  if (raw === 'Required') return `${label}: This field cannot be left blank.`;
  if (raw === 'Invalid email') return `${label}: Please enter a valid email address.`;
  if (raw === 'Invalid url') return `${label}: Please enter a full link starting with https://`;
  const minMatch = raw.match(/at least (\d+) character/i);
  if (minMatch) return `${label}: Please write at least ${minMatch[1]} characters.`;
  return `${label}: ${raw}`;
}

export function errorText(error: unknown) {
  if (error instanceof ApiError) {
    const details = error.details as { fieldErrors?: Record<string, string[]> } | undefined;
    const fieldErrors = details?.fieldErrors;
    if (fieldErrors) {
      const first = Object.entries(fieldErrors).find(([, messages]) => messages?.length);
      if (first?.[1]?.[0]) return friendlyFieldError(first[0], first[1][0]);
    }
    if (error.message === 'Duplicate record') {
      return 'An item with that same web address or email already exists. Please use a different one.';
    }
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
}

type ServerFetchOptions = {
  revalidate?: number;
  tags?: string[];
};

export async function serverFetch<T>(
  path: string,
  options: number | ServerFetchOptions = DEFAULT_REVALIDATE,
): Promise<Success<T> | null> {
  const opts: ServerFetchOptions = typeof options === 'number' ? { revalidate: options } : options;
  const revalidate = opts.revalidate ?? DEFAULT_REVALIDATE;
  const tags = opts.tags ?? [];
  const cacheKey = `${path}::${tags.join(',')}`;

  if (revalidate > 0) {
    const cached = readMemory<T>(cacheKey);
    if (cached !== undefined) return cached;
    const pending = inflight.get(cacheKey);
    if (pending) return pending as Promise<Success<T> | null>;
  }

  const request = (async (): Promise<Success<T> | null> => {
    try {
      const res = await fetch(apiUrl(path), {
        headers: { Accept: 'application/json' },
        ...(revalidate === 0
          ? { cache: 'no-store' as const, ...(tags.length ? { next: { tags } } : {}) }
          : { next: { revalidate, ...(tags.length ? { tags } : {}) } }),
      });
      if (res.status === 404) {
        remember(cacheKey, null, Math.min(revalidate, 15), tags);
        return null;
      }
      if (!res.ok) return null;
      const body = await readBody<T>(res);
      remember(cacheKey, body, revalidate, tags);
      return body;
    } catch {
      return null;
    } finally {
      inflight.delete(cacheKey);
    }
  })();

  if (revalidate > 0) inflight.set(cacheKey, request as Promise<Success<unknown> | null>);
  return request;
}

let refreshLock: Promise<SessionUser | null> | null = null;
let cachedSessionUser: SessionUser | null = null;

export function getCachedSessionUser() {
  return cachedSessionUser;
}

export function setCachedSessionUser(user: SessionUser | null) {
  cachedSessionUser = user;
}

export function refreshSession() {
  if (!refreshLock) {
    refreshLock = (async () => {
      try {
        const res = await fetch(apiUrl('/auth/refresh'), {
          method: 'POST',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) {
          setAccessToken(null);
          cachedSessionUser = null;
          return null;
        }
        const json = (await res.json()) as { data?: { accessToken?: string; user?: SessionUser } };
        if (!json.data?.accessToken || !json.data.user) {
          setAccessToken(null);
          cachedSessionUser = null;
          return null;
        }
        setAccessToken(json.data.accessToken);
        cachedSessionUser = json.data.user;
        return json.data.user;
      } catch {
        setAccessToken(null);
        cachedSessionUser = null;
        return null;
      } finally {
        refreshLock = null;
      }
    })();
  }
  return refreshLock;
}

type ClientInit = RequestInit & { auth?: boolean; retry?: boolean };

export async function clientFetch<T>(path: string, init: ClientInit = {}): Promise<Success<T>> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  const isForm = typeof FormData !== 'undefined' && init.body instanceof FormData;
  if (init.body && !isForm && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (init.auth !== false) {
    const token = getAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && init.auth !== false && init.retry !== false) {
    const user = await refreshSession();
    if (user) return clientFetch<T>(path, { ...init, retry: false });
  }

  return readBody<T>(res);
}

export async function downloadAuthed(path: string, filename: string) {
  const token = getAccessToken();
  const headers = new Headers();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  let res = await fetch(apiUrl(path), { credentials: 'include', headers });
  if (res.status === 401) {
    const user = await refreshSession();
    if (!user) throw new ApiError('Please sign in again', 401);
    const retryHeaders = new Headers();
    const next = getAccessToken();
    if (next) retryHeaders.set('Authorization', `Bearer ${next}`);
    res = await fetch(apiUrl(path), { credentials: 'include', headers: retryHeaders });
  }
  if (!res.ok) throw new ApiError('Download failed', res.status);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
