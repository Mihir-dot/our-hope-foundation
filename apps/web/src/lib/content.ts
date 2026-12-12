import { cache } from 'react';
import { serverFetch } from './api';
import { primaryNav } from './nav';
import type {
  EventItem,
  ListResult,
  MenuItem,
  PageDoc,
  Pathway,
  Program,
  Resource,
  SearchResults,
  SiteSettings,
  Story,
  TeamMember,
} from './types';

export function first(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function qs(params: Record<string, string | number | undefined | null>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : '';
}

async function list<T>(
  path: string,
  params: Record<string, string | number | undefined | null> = {},
  tags: string[] = [],
): Promise<ListResult<T>> {
  const result = await serverFetch<T[]>(`${path}${qs(params)}`, { tags });
  return { items: result?.data ?? [], meta: result?.meta };
}

export function listPages(params: Record<string, string | number | undefined | null> = {}) {
  return list<PageDoc>('/pages', params, ['pages']);
}

export const getPage = cache(async (slug: string) => {
  const result = await serverFetch<PageDoc>(`/pages/${slug}`, {
    tags: ['pages', `page:${slug}`],
  });
  return result?.data ?? null;
});

export const getSettings = cache(async () => {
  const result = await serverFetch<SiteSettings>('/settings/public', {
    tags: ['settings'],
  });
  return result?.data ?? null;
});

export const getMenu = cache(async (location: 'header' | 'footer' | 'legal'): Promise<MenuItem[]> => {
  const result = await serverFetch<{ items?: MenuItem[] }>(`/menus/${location}`, {
    tags: ['menus', `menu:${location}`],
  });
  return result?.data?.items ?? [];
});

/** One parallel chrome fetch for layout + footer (avoids waterfall). */
export const getSiteChrome = cache(async () => {
  const [settings, header, footer, legal] = await Promise.all([
    getSettings(),
    getMenu('header'),
    getMenu('footer'),
    getMenu('legal'),
  ]);
  return {
    settings,
    header: header.length ? header : fallbackHeader,
    footer: footer.length ? footer : fallbackFooter,
    legal: legal.length ? legal : fallbackLegal,
  };
});

export function listPrograms(params: Record<string, string | number | undefined | null> = {}) {
  return list<Program>('/programs', params, ['programs']);
}

export const getProgram = cache(async (slug: string) => {
  const result = await serverFetch<Program>(`/programs/${slug}`, {
    tags: ['programs', `program:${slug}`],
  });
  return result?.data ?? null;
});

export function listEvents(params: Record<string, string | number | undefined | null> = {}) {
  return list<EventItem>('/events', params, ['events']);
}

export const getEvent = cache(async (slug: string) => {
  const result = await serverFetch<EventItem>(`/events/${slug}`, {
    tags: ['events', `event:${slug}`],
  });
  return result?.data ?? null;
});

export function listResources(params: Record<string, string | number | undefined | null> = {}) {
  return list<Resource>('/resources', params, ['resources']);
}

export const getResource = cache(async (slug: string) => {
  const result = await serverFetch<Resource>(`/resources/${slug}`, {
    tags: ['resources', `resource:${slug}`],
  });
  return result?.data ?? null;
});

export function listStories(params: Record<string, string | number | undefined | null> = {}) {
  return list<Story>('/stories', params, ['stories']);
}

export const getStory = cache(async (slug: string) => {
  const result = await serverFetch<Story>(`/stories/${slug}`, {
    tags: ['stories', `story:${slug}`],
  });
  return result?.data ?? null;
});

export function listPathways(params: Record<string, string | number | undefined | null> = {}) {
  return list<Pathway>('/pathways', params, ['pathways']);
}

export function listTeam(params: Record<string, string | number | undefined | null> = {}) {
  return list<TeamMember>('/team', params, ['team']);
}

export const getTeamMember = cache(async (slug: string) => {
  const result = await serverFetch<TeamMember>(`/team/${slug}`, {
    tags: ['team', `team:${slug}`],
  });
  return result?.data ?? null;
});

export const getPathway = cache(async (slug: string) => {
  const result = await serverFetch<Pathway>(`/pathways/${slug}`, {
    tags: ['pathways', `pathway:${slug}`],
  });
  return result?.data ?? null;
});

export function searchContent(q: string) {
  return serverFetch<SearchResults>(`/search${qs({ q })}`, {
    revalidate: 0,
    tags: ['programs', 'resources', 'stories', 'events', 'pathways', 'team', 'pages'],
  }).then((result) => result?.data ?? { programs: [], resources: [], stories: [], events: [], pathways: [], team: [], pages: [] });
}

export const fallbackHeader: MenuItem[] = [...primaryNav, { label: 'Donate', href: '/donate' }];

export const fallbackFooter: MenuItem[] = [
  { label: 'About', href: '/about' },
  { label: 'Explore & Learn', href: '/explore' },
  { label: 'Programs', href: '/programs' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Donate', href: '/donate' },
];

export const fallbackLegal: MenuItem[] = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Accessibility', href: '/accessibility' },
  { label: 'Donor terms', href: '/donor-terms' },
  { label: 'Child safety', href: '/child-safety' },
];
