'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Badge, statusTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';
import { formatAUD, formatSydneyDate, isoToSydneyInput, labelize, sydneyInputToIso } from '@/lib/format';
import { cmsMediaUrl } from '@/lib/media';
import { slugify } from '@/lib/slug';
import type { ApiMeta } from '@/lib/types';
import { MediaField } from './MediaField';
import type { FieldSpec, ResourceConfig } from './resources';

type Values = Record<string, string | boolean | string[]>;
type Row = Record<string, unknown> & { id?: string };

function textOf(value: unknown) {
  return value == null ? '' : String(value);
}

function idList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object' && 'id' in item) return String((item as { id: unknown }).id);
      return String(item);
    })
    .filter(Boolean);
}

function blank(config: ResourceConfig): Values {
  const values: Values = {};
  for (const field of config.fields) {
    if (field.type === 'checkbox') values[field.name] = false;
    else if (field.type === 'checks') values[field.name] = [];
    else if (field.type === 'json') values[field.name] = '[]';
    else if (field.name === 'status') values[field.name] = 'draft';
    else if (field.name === 'timezone') values[field.name] = 'Australia/Sydney';
    else if (field.name === 'capacity') values[field.name] = '100';
    else if (field.name === 'language') values[field.name] = 'en';
    else if (field.name === 'role') values[field.name] = 'editor';
    else if ((field.name === 'format' || field.name === 'type') && field.options?.[0]) values[field.name] = field.options[0].value;
    else values[field.name] = '';
  }
  return values;
}

function hydrate(config: ResourceConfig, doc: Record<string, unknown>): Values {
  const values = blank(config);
  const seo = (doc.seo ?? {}) as { title?: string; description?: string };
  for (const field of config.fields) {
    if (field.name === 'seoTitle') {
      values.seoTitle = seo.title ?? '';
      continue;
    }
    if (field.name === 'seoDescription') {
      values.seoDescription = seo.description ?? '';
      continue;
    }
    const raw = doc[field.name];
    if (field.type === 'checkbox') values[field.name] = Boolean(raw);
    else if (field.type === 'checks') values[field.name] = idList(raw);
    else if (field.type === 'json') values[field.name] = JSON.stringify(raw ?? [], null, 2);
    else if (field.type === 'media') values[field.name] = textOf(raw);
    else if (field.type === 'datetime') values[field.name] = isoToSydneyInput(raw);
    else if (config.readOnly && field.name === 'amountCents') values[field.name] = formatAUD(Number(raw) || 0);
    else if (config.readOnly && field.name === 'createdAt') values[field.name] = formatSydneyDate(textOf(raw));
    else if (config.readOnly && field.name === 'frequency') values[field.name] = labelize(textOf(raw));
    else if (field.type === 'number') values[field.name] = raw == null || raw === '' ? '' : String(raw);
    else values[field.name] = textOf(raw);
  }
  return values;
}

function prepare(config: ResourceConfig, values: Values, isNew: boolean) {
  const payload: Record<string, unknown> = {};
  for (const field of config.fields) {
    if (field.readOnly || field.name === 'seoTitle' || field.name === 'seoDescription') continue;
    if (!isNew && field.name === 'email' && config.endpoint.endsWith('/users')) continue;
    const value = values[field.name];
    if (field.type === 'password') {
      if (!textOf(value)) continue;
      payload[field.name] = textOf(value);
      continue;
    }
    if (field.type === 'checkbox') {
      payload[field.name] = Boolean(value);
      continue;
    }
    if (field.type === 'checks') {
      payload[field.name] = Array.isArray(value) ? value : [];
      continue;
    }
    if (field.type === 'json') {
      const parsed = JSON.parse(textOf(value) || 'null');
      payload[field.name] = parsed ?? [];
      continue;
    }
    if (field.type === 'media') {
      payload[field.name] = textOf(value) || null;
      continue;
    }
    if (field.type === 'number') {
      const raw = textOf(value).trim();
      if (!raw) continue;
      payload[field.name] = Number(raw);
      continue;
    }
    if (field.type === 'datetime') {
      const iso = sydneyInputToIso(textOf(value));
      if (iso) payload[field.name] = iso;
      continue;
    }
    const text = textOf(value);
    if (field.name === 'slug') {
      payload[field.name] = slugify(text);
      continue;
    }
    if (field.name.endsWith('Id')) {
      payload[field.name] = text || null;
      continue;
    }
    if (field.type === 'select' && text === '' && !field.required) continue;
    payload[field.name] = text;
  }
  if (config.fields.some((field) => field.name === 'seoTitle')) {
    payload.seo = { title: textOf(values.seoTitle), description: textOf(values.seoDescription) };
  }
  return payload;
}

const visitorStatus: Record<string, string> = {
  draft: 'Hidden (draft)',
  published: 'On the website',
  archived: 'Removed',
};

function statusLabel(raw: string) {
  return visitorStatus[raw] || labelize(raw);
}

function cell(row: Row, column: ResourceConfig['columns'][number]) {
  const value = row[column.key];
  if (column.kind === 'money') return formatAUD(Number(value) || 0);
  if (column.kind === 'date') return formatSydneyDate(typeof value === 'string' ? value : undefined);
  if (column.kind === 'bool') return value ? 'Yes' : 'No';
  if (column.kind === 'status') {
    const raw = textOf(value);
    return <Badge tone={statusTone(raw)}>{statusLabel(raw)}</Badge>;
  }
  return textOf(value);
}

export function AdminList({ config }: { config: ResourceConfig }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const hasStatus = config.columns.some((column) => column.key === 'status');

  async function load(nextPage = page, query = q, nextStatus = status) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page: String(nextPage), limit: '20' });
      if (query.trim()) params.set('q', query.trim());
      if (nextStatus) params.set('status', nextStatus);
      const result = await clientFetch<Row[]>(`${config.endpoint}?${params}`);
      setRows(Array.isArray(result.data) ? result.data : []);
      setMeta(result.meta ?? null);
      setPage(nextPage);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(1, '', '');
    // initial load only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.endpoint]);

  async function togglePublish(row: Row) {
    if (!row.id) return;
    const isLive = row.status === 'published';
    const nextStatus = isLive ? 'draft' : 'published';
    setBusyId(row.id);
    setError('');
    setNotice('');
    try {
      if (config.publish && !isLive) {
        await clientFetch(`${config.endpoint}/${row.id}/publish`, { method: 'POST' });
      } else {
        await clientFetch(`${config.endpoint}/${row.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus }),
        });
      }
      setRows((current) => current.map((item) => (item.id === row.id ? { ...item, status: nextStatus } : item)));
      setNotice(
        isLive
          ? 'Hidden from the public website. You can publish it again anytime.'
          : 'Now live on the public website.',
      );
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusyId(null);
    }
  }

  async function quickDelete(row: Row) {
    if (!row.id) return;
    const isHome = config.endpoint.endsWith('/pages') && row.slug === 'home';
    if (isHome) return;
    const permanent = Boolean(config.permanentDelete && row.status !== 'published');
    const prompt = permanent
      ? `Permanently delete "${textOf(row.title || row.name || config.singular)}"? This cannot be undone.`
      : config.remove === 'archive'
        ? `Remove "${textOf(row.title || row.name || config.singular)}" from the public website? (It moves to Removed so you can restore it later.)`
        : `Delete "${textOf(row.title || row.name || config.singular)}"? This cannot be undone.`;
    if (!window.confirm(prompt)) return;
    setBusyId(row.id);
    setError('');
    setNotice('');
    try {
      await clientFetch(`${config.endpoint}/${row.id}${permanent ? '?permanent=true' : ''}`, { method: 'DELETE' });
      if (permanent || config.remove === 'delete') {
        setRows((current) => current.filter((item) => item.id !== row.id));
        setNotice('Deleted.');
      } else {
        setRows((current) => current.map((item) => (item.id === row.id ? { ...item, status: 'archived' } : item)));
        setNotice('Removed from the public website.');
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">Manage</p>
          <h1>{config.title}</h1>
          {config.publicEffect ? (
            <p className="admin-effect-banner">
              <strong>Where this shows on the public site:</strong> {config.publicEffect}
            </p>
          ) : null}
        </div>
        {config.create ? (
          <Button href={`${config.endpoint}/new`}>+ Add {config.singular.toLowerCase()}</Button>
        ) : null}
      </header>

      <div className="admin-toolbar">
        <form
          className="admin-search"
          onSubmit={(event) => {
            event.preventDefault();
            load(1, q, status);
          }}
        >
          <Field
            label={`Search ${config.title.toLowerCase()}`}
            name="q"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
          <button className="btn btn-secondary" type="submit">
            Search
          </button>
          {q || status ? (
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setQ('');
                setStatus('');
                load(1, '', '');
              }}
            >
              Reset
            </button>
          ) : null}
        </form>
        {hasStatus ? (
          <div className="field admin-filter">
            <label htmlFor="status-filter">Visibility / Status</label>
            <select
              id="status-filter"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                load(1, q, event.target.value);
              }}
            >
              <option value="">All</option>
              {(config.statusFilter || [
                { value: 'draft', label: 'Hidden (draft)' },
                { value: 'published', label: 'On the website' },
                { value: 'archived', label: 'Removed' },
              ]).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      {notice ? <p className="notice">{notice}</p> : null}
      {error ? (
        <p className="notice bad" role="alert">
          {error}
        </p>
      ) : null}
      {loading && rows.length === 0 ? <Spinner label={`Loading ${config.title.toLowerCase()}`} /> : null}
      {!loading && rows.length === 0 ? (
        <EmptyState
          title={`No ${config.title.toLowerCase()} found`}
          body={q || status ? 'Try clearing the search or status filter.' : undefined}
        />
      ) : null}
      {rows.length ? (
        <div className="table-wrap admin-panel">
          <table className="data">
            <thead>
              <tr>
                {config.columns.map((column) => (
                  <th key={column.key} scope="col">
                    {column.label}
                  </th>
                ))}
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const publicUrl = row.status === 'published' && config.publicUrlFor ? config.publicUrlFor(row) : null;
                const isHome = config.endpoint.endsWith('/pages') && row.slug === 'home';
                const busy = busyId === row.id;
                return (
                  <tr key={row.id || textOf(row[config.columns[0].key])}>
                    {config.columns.map((column, index) => (
                      <td key={column.key}>
                        {index === 0 && row.id ? (
                          <Link href={`${config.endpoint}/${row.id}`}>{cell(row, column)}</Link>
                        ) : (
                          cell(row, column)
                        )}
                      </td>
                    ))}
                    <td>
                      <div className="row-actions">
                        {row.id ? (
                          <Link href={`${config.endpoint}/${row.id}`} className="btn btn-secondary btn-small">
                            {config.readOnly ? 'View' : 'Edit'}
                          </Link>
                        ) : null}
                        {config.publishable && row.id && !isHome ? (
                          <button
                            type="button"
                            className="btn btn-ghost btn-small"
                            disabled={busy}
                            onClick={() => togglePublish(row)}
                          >
                            {row.status === 'published' ? 'Hide' : 'Publish'}
                          </button>
                        ) : null}
                        {publicUrl ? (
                          <a href={publicUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-small">
                            Live site ↗
                          </a>
                        ) : null}
                        {config.remove && row.id && !isHome ? (
                          <button
                            type="button"
                            className="btn btn-ghost btn-small"
                            disabled={busy}
                            onClick={() => quickDelete(row)}
                          >
                            {config.permanentDelete && row.status !== 'published' ? 'Delete' : config.remove === 'archive' ? 'Remove' : 'Delete'}
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
      {meta && (meta.pages || 1) > 1 ? (
        <div className="pager admin-pager">
          <button
            type="button"
            className="btn btn-secondary btn-small"
            disabled={page <= 1}
            onClick={() => load(page - 1)}
          >
            Previous
          </button>
          <span>
            Page {meta.page || page} of {meta.pages}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-small"
            disabled={page >= (meta.pages || 1)}
            onClick={() => load(page + 1)}
          >
            Next
          </button>
        </div>
      ) : null}
    </section>
  );
}

function LiveCardPreview({ kind, values }: { kind: NonNullable<ResourceConfig['previewKind']>; values: Values }) {
  const title = textOf(values.title || values.name) || 'Untitled';
  const summary = textOf(values.summary || values.excerpt || values.bio);
  const mediaId = textOf(values.photoId || values.coverId);
  const image = cmsMediaUrl(mediaId);

  if (kind === 'team') {
    const initials = title
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');
    return (
      <aside className="admin-panel live-preview-box">
        <p className="eyebrow">Live website preview — Homepage &amp; Team profile</p>
        <article className="card team-card live-preview-card">
          <div className="team-photo">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt={title} />
            ) : (
              <span className="team-avatar tone-0">{initials || 'OH'}</span>
            )}
          </div>
          <p className="eyebrow">{textOf(values.position) || 'Position / role'}</p>
          <h3>{title}</h3>
          <p>{summary ? `${summary.slice(0, 150)}${summary.length > 150 ? '…' : ''}` : 'Short biography will appear here.'}</p>
          <span className="view-all">View profile →</span>
        </article>
      </aside>
    );
  }

  const badge =
    kind === 'program'
      ? textOf(values.format)
      : kind === 'event'
        ? textOf(values.format)
        : kind === 'resource'
          ? textOf(values.type)
          : textOf(values.authorName);

  const cta =
    kind === 'program'
      ? 'View Program →'
      : kind === 'event'
        ? 'Register →'
        : kind === 'resource'
          ? 'Open resource →'
          : 'Read story →';

  return (
    <aside className="admin-panel live-preview-box">
      <p className="eyebrow">Live website card preview</p>
      <article className="card live-preview-card">
        {image ? (
          <div className="live-preview-cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={title} />
          </div>
        ) : (
          <div className="live-preview-cover live-preview-placeholder">
            <span className="meta">Default site image will appear unless you attach a cover photo</span>
          </div>
        )}
        <div className="card-top">
          {badge ? <Badge tone="info">{labelize(badge)}</Badge> : null}
          {kind === 'program' && values.featured ? <Badge tone="good">Featured on Home</Badge> : null}
        </div>
        <h3>{title}</h3>
        {kind === 'event' && values.startAt ? (
          <p className="meta">{formatSydneyDate(sydneyInputToIso(textOf(values.startAt)))}</p>
        ) : null}
        <p>{summary || 'Short summary will appear here for visitors.'}</p>
        <span className="learn-more">{cta}</span>
      </article>
    </aside>
  );
}

export function AdminEditor({ config, id }: { config: ResourceConfig; id: string }) {
  const router = useRouter();
  const isNew = id === 'new';
  const [values, setValues] = useState<Values>(() => blank(config));
  const [choices, setChoices] = useState<Record<string, { value: string; label: string }[]>>({});
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const slugTouched = useRef(!isNew);

  useEffect(() => {
    let cancel = false;
    const loads = config.fields.filter((field) => field.optionsFrom);
    if (!loads.length) return;
    Promise.all(
      loads.map(async (field) => {
        const result = await clientFetch<Row[]>(field.optionsFrom || '');
        const options = (result.data || []).map((row) => ({
          value: textOf(row.id),
          label: textOf(row[field.optionLabel || 'title'] || row.name || row.email || row.id),
        }));
        return [field.name, options] as const;
      }),
    )
      .then((entries) => {
        if (!cancel) setChoices(Object.fromEntries(entries));
      })
      .catch(() => undefined);
    return () => {
      cancel = true;
    };
  }, [config]);

  useEffect(() => {
    if (isNew) {
      setValues(blank(config));
      setLoading(false);
      return;
    }
    let cancel = false;
    setLoading(true);
    clientFetch<Record<string, unknown>>(`${config.endpoint}/${id}`)
      .then((result) => {
        if (!cancel) setValues(hydrate(config, result.data));
      })
      .catch((err) => {
        if (!cancel) setError(errorText(err));
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, [config, id, isNew]);

  function setValue(name: string, value: string | boolean | string[]) {
    if (name === 'slug') slugTouched.current = true;
    setValues((current) => {
      const next = { ...current, [name]: value };
      const source = name === 'title' || name === 'name' ? textOf(value) : '';
      if (isNew && !slugTouched.current && source && config.fields.some((field) => field.name === 'slug')) {
        next.slug = slugify(source);
      }
      return next;
    });
  }

  async function saveWithStatus(overrideStatus?: 'published' | 'draft') {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      if (isNew && config.endpoint.endsWith('/users') && !textOf(values.password)) {
        throw new Error('Please choose a password (at least 10 characters) for the new staff user.');
      }
      const nextValues = overrideStatus ? { ...values, status: overrideStatus } : values;
      const payload = prepare(config, nextValues, isNew);
      if (isNew) {
        const created = await clientFetch<{ id: string }>(config.endpoint, { method: 'POST', body: JSON.stringify(payload) });
        if (config.publish && overrideStatus === 'published') {
          await clientFetch(`${config.endpoint}/${created.data.id}/publish`, { method: 'POST' });
        }
        router.replace(`${config.endpoint}/${created.data.id}`);
        return;
      }
      await clientFetch(`${config.endpoint}/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      if (config.publish && overrideStatus === 'published') {
        await clientFetch(`${config.endpoint}/${id}/publish`, { method: 'POST' });
      }
      if (overrideStatus) setValues(nextValues);
      setMessage(
        nextValues.status === 'published'
          ? 'Saved and live on the public website.'
          : nextValues.status === 'draft'
            ? 'Saved as Hidden (draft). Public visitors cannot see it.'
            : 'Saved.',
      );
    } catch (err) {
      setError(err instanceof SyntaxError ? 'One of the advanced fields could not be read.' : errorText(err));
    } finally {
      setSaving(false);
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    await saveWithStatus();
  }

  async function remove(permanent = false) {
    const label = textOf(values.title || values.name || config.singular);
    const prompt = permanent
      ? `Permanently delete "${label}"? This cannot be undone.`
      : config.remove === 'archive'
        ? `Remove "${label}" from the public website? You can still find it under Removed later.`
        : `Delete "${label}"? This cannot be undone.`;
    if (!window.confirm(prompt)) return;
    try {
      await clientFetch(`${config.endpoint}/${id}${permanent ? '?permanent=true' : ''}`, { method: 'DELETE' });
      router.push(config.endpoint);
    } catch (err) {
      setError(errorText(err));
    }
  }

  if (loading) return <Spinner label="Loading record" />;

  const currentStatus = textOf(values.status);
  const publicUrl = !isNew && config.publicUrlFor ? config.publicUrlFor({ slug: values.slug }) : null;
  const isLive = currentStatus === 'published';

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">
            <Link href={config.endpoint}>← Back to {config.title}</Link>
          </p>
          <h1>
            {isNew
              ? `Add ${config.singular.toLowerCase()}`
              : textOf(values.title || values.name || config.singular)}
          </h1>
          {config.publishable ? (
            <div className="cluster" style={{ marginTop: '0.45rem' }}>
              <Badge tone={statusTone(currentStatus)}>{statusLabel(currentStatus || 'draft')}</Badge>
              {publicUrl ? (
                <span className="meta">
                  Website address: <code>{publicUrl}</code>
                </span>
              ) : null}
            </div>
          ) : null}
          {config.publicEffect ? (
            <p className="admin-effect-banner">
              <strong>Where this shows:</strong> {config.publicEffect}
            </p>
          ) : null}
        </div>
        <div className="cluster admin-actions">
          {publicUrl && isLive ? (
            <a href={publicUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
              View on website ↗
            </a>
          ) : null}
          {config.publishable && !isNew && !isLive ? (
            <Button type="button" variant="primary" disabled={saving} onClick={() => saveWithStatus('published')}>
              Publish to website
            </Button>
          ) : null}
          {config.publishable && !isNew && isLive ? (
            <Button type="button" variant="secondary" disabled={saving} onClick={() => saveWithStatus('draft')}>
              Unpublish (hide)
            </Button>
          ) : null}
          {config.remove && !isNew ? (
            <button type="button" className="btn btn-ghost" onClick={() => remove(false)}>
              {config.remove === 'archive' ? 'Archive' : 'Delete'}
            </button>
          ) : null}
          {config.permanentDelete && !isNew ? (
            <button type="button" className="btn btn-ghost" onClick={() => remove(true)}>
              Delete permanently
            </button>
          ) : null}
        </div>
      </header>

      <div className={config.previewKind ? 'admin-editor-layout' : ''}>
        <form onSubmit={onSubmit} className="form-grid two admin-panel admin-form">
          {config.fields.map((field) => (
            <EditorField
              key={field.name}
              field={field}
              value={values[field.name]}
              options={choices[field.name]}
              disabled={Boolean(
                config.readOnly ||
                  field.readOnly ||
                  (!isNew && field.name === 'email' && config.endpoint.endsWith('/users')),
              )}
              onChange={(value) => setValue(field.name, value)}
            />
          ))}
          {message ? <p className="notice span-2">{message}</p> : null}
          {error ? (
            <p className="field-error span-2" role="alert">
              {error}
            </p>
          ) : null}
          {config.readOnly ? null : (
            <div className="span-2 admin-form-actions cluster">
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving…' : isNew ? `Save ${config.singular.toLowerCase()}` : 'Save changes'}
              </Button>
              {config.publishable && !isLive ? (
                <Button type="button" variant="secondary" disabled={saving} onClick={() => saveWithStatus('published')}>
                  {saving ? 'Publishing…' : 'Save & show on website'}
                </Button>
              ) : null}
            </div>
          )}
        </form>
        {config.previewKind ? <LiveCardPreview kind={config.previewKind} values={values} /> : null}
      </div>
    </section>
  );
}

function EditorField({
  field,
  value,
  options,
  disabled,
  onChange,
}: {
  field: FieldSpec;
  value: string | boolean | string[] | undefined;
  options?: { value: string; label: string }[];
  disabled: boolean;
  onChange: (value: string | boolean | string[]) => void;
}) {
  const span = field.span === 2 ? 'span-2' : '';
  if (field.type === 'checkbox') {
    return (
      <label className={`check ${span}`}>
        <input type="checkbox" checked={Boolean(value)} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
        <span>{field.label}</span>
      </label>
    );
  }
  if (field.type === 'checks') {
    const selected = Array.isArray(value) ? value : [];
    const list = options || field.options || [];
    return (
      <fieldset className={span} disabled={disabled}>
        <legend className="fieldset-label">{field.label}</legend>
        <div className="check-grid">
          {list.map((option) => (
            <label key={option.value} className="check">
              <input
                type="checkbox"
                checked={selected.includes(option.value)}
                onChange={(event) => {
                  onChange(event.target.checked ? [...selected, option.value] : selected.filter((item) => item !== option.value));
                }}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
        {field.hint ? <p className="field-hint">{field.hint}</p> : null}
      </fieldset>
    );
  }
  if (field.type === 'select') {
    return (
      <div className={span}>
        <Field
          label={field.label}
          name={field.name}
          as="select"
          hint={field.hint}
          required={field.required}
          disabled={disabled}
          value={textOf(value)}
          options={field.options || []}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    );
  }
  if (field.type === 'media') {
    return (
      <div className={span}>
        <MediaField
          label={field.label}
          name={field.name}
          hint={field.hint}
          disabled={disabled}
          value={textOf(value)}
          onChange={(next) => onChange(next)}
        />
      </div>
    );
  }
  return (
    <div className={span}>
      <Field
        label={field.label}
        name={field.name}
        as={field.type === 'textarea' || field.type === 'json' ? 'textarea' : 'input'}
        type={field.type === 'textarea' || field.type === 'json' ? undefined : field.type}
        hint={field.hint}
        required={field.required && field.type !== 'password'}
        disabled={disabled}
        rows={field.rows || (field.type === 'json' ? 12 : undefined)}
        value={textOf(value)}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
