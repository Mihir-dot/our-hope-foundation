'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Badge, statusTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';
import { publicPathForPage } from '@/lib/routes';
import { slugify } from '@/lib/slug';

type PageDoc = {
  id?: string;
  title?: string;
  slug?: string;
  status?: string;
  seo?: { title?: string; description?: string };
  blocks?: { id?: string; type?: string; data?: { html?: string; title?: string; text?: string } }[];
};

const visibility = [
  { value: 'draft', label: 'Hidden (draft)' },
  { value: 'published', label: 'On the website' },
  { value: 'archived', label: 'Removed' },
];

const CORE_SLUGS = new Set([
  'home',
  'about',
  'contact',
  'get-involved',
  'volunteer',
  'partnerships',
  'support-our-foundation',
  'privacy',
  'terms',
  'accessibility',
  'donor-terms',
  'child-safety',
]);

function htmlToText(html: string) {
  return html
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function textToHtml(value: string) {
  return value
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export function SimplePageEditor({ id, initial }: { id: string; initial?: PageDoc | null }) {
  const router = useRouter();
  const isNew = id === 'new';
  const [title, setTitle] = useState(initial?.title || '');
  const [slug, setSlug] = useState(initial?.slug || '');
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [status, setStatus] = useState(initial?.status || 'draft');
  const [body, setBody] = useState('');
  const [seoTitle, setSeoTitle] = useState(initial?.seo?.title || '');
  const [seoDescription, setSeoDescription] = useState(initial?.seo?.description || '');
  const [blockId, setBlockId] = useState('page-body');
  const [splitId, setSplitId] = useState('');
  const [splitTitle, setSplitTitle] = useState('');
  const [splitText, setSplitText] = useState('');
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(!isNew && !initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew || initial) {
      if (initial) fill(initial);
      return;
    }
    let cancel = false;
    clientFetch<PageDoc>(`/admin/pages/${id}`)
      .then((result) => {
        if (!cancel) fill(result.data);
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
  }, [id, initial, isNew]);

  function fill(doc: PageDoc) {
    setTitle(doc.title || '');
    setSlug(doc.slug || '');
    setStatus(doc.status || 'draft');
    setSeoTitle(doc.seo?.title || '');
    setSeoDescription(doc.seo?.description || '');
    const rich = (doc.blocks || []).filter((block) => block.type === 'richText');
    const split = (doc.blocks || []).find((block) => block.type === 'splitFeature');
    setBlockId(rich[0]?.id || `${doc.slug || 'page'}-body`);
    setBody(rich.map((block) => htmlToText(block.data?.html || '')).filter(Boolean).join('\n\n'));
    setSplitId(split?.id || '');
    setSplitTitle(split?.data?.title || '');
    setSplitText(split?.data?.text || '');
    setLoading(false);
  }

  async function saveWithStatus(overrideStatus?: string) {
    setSaving(true);
    setError('');
    setMessage('');
    const nextStatus = overrideStatus || status;
    const webAddress = slugify(slug || title);
    if (webAddress.length < 2) {
      setError('Add a title so the page has a valid web address.');
      setSaving(false);
      return;
    }
    const payload = {
      title: title.trim(),
      slug: webAddress,
      status: nextStatus,
      seo: { title: seoTitle, description: seoDescription },
      blocks: [
        { id: blockId, type: 'richText', data: { html: textToHtml(body) } },
        ...(splitId ? [{ id: splitId, type: 'splitFeature', data: { title: splitTitle, text: splitText } }] : []),
      ],
    };
    try {
      if (isNew) {
        const created = await clientFetch<{ id: string }>('/admin/pages', { method: 'POST', body: JSON.stringify(payload) });
        if (nextStatus === 'published') await clientFetch(`/admin/pages/${created.data.id}/publish`, { method: 'POST' });
        router.replace(`/admin/pages/${created.data.id}`);
        return;
      }
      await clientFetch(`/admin/pages/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      if (nextStatus === 'published') await clientFetch(`/admin/pages/${id}/publish`, { method: 'POST' });
      setSlug(webAddress);
      setStatus(nextStatus);
      setMessage(
        nextStatus === 'published'
          ? `Saved! Visitors can now read this page at ${publicPathForPage(webAddress)}.`
          : 'Saved as Hidden. Visitors cannot see this page until you click Publish.',
      );
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete "${title || slug}" permanently? This cannot be undone.`)) return;
    try {
      await clientFetch(`/admin/pages/${id}`, { method: 'DELETE' });
      router.push('/admin/pages');
    } catch (err) {
      setError(errorText(err));
    }
  }

  if (loading) return <Spinner label="Loading page" />;

  const publicUrl = slug ? publicPathForPage(slug) : '';
  const isLive = status === 'published';
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">
            <Link href="/admin/pages">← Back to Pages</Link>
          </p>
          <h1>{isNew ? 'Add page' : title || 'Page'}</h1>
          <div className="cluster" style={{ marginTop: '0.45rem' }}>
            <Badge tone={statusTone(status)}>
              {status === 'published' ? 'On the website' : status === 'archived' ? 'Removed' : 'Hidden (draft)'}
            </Badge>
            {publicUrl ? (
              <span className="meta">
                Public link: <code>{publicUrl}</code>
              </span>
            ) : null}
          </div>
          <p className="admin-effect-banner">
            <strong>Where this shows:</strong>{' '}
            {publicUrl
              ? `When set to On the website, visitors see this wording at ${publicUrl}.`
              : 'Choose a title to create the public web address automatically.'}{' '}
            {CORE_SLUGS.has(slug) ? 'This is one of the website’s main pages — avoid changing its web address.' : ''}
          </p>
        </div>
        <div className="cluster admin-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setPreview((value) => !value)}>
            {preview ? 'Back to editing' : 'Preview page'}
          </button>
          {!isNew && isLive && publicUrl ? (
            <a href={publicUrl} target="_blank" rel="noreferrer" className="btn btn-secondary">
              View on website ↗
            </a>
          ) : null}
          {!isNew && !isLive ? (
            <Button type="button" disabled={saving} onClick={() => saveWithStatus('published')}>
              Publish
            </Button>
          ) : null}
          {!isNew && isLive ? (
            <Button type="button" variant="secondary" disabled={saving} onClick={() => saveWithStatus('draft')}>
              Unpublish (hide)
            </Button>
          ) : null}
          {!isNew && slug !== 'home' ? (
            <button type="button" className="btn btn-ghost" onClick={remove}>
              Delete
            </button>
          ) : null}
        </div>
      </header>

      {preview ? (
        <article className="admin-panel live-preview-box">
          <p className="eyebrow">Live page preview — {publicUrl || '/your-page'}</p>
          <h2>{title || 'Untitled page'}</h2>
          {seoDescription ? <p className="lede">{seoDescription}</p> : null}
          <div className="prose" style={{ marginTop: '1rem' }}>
            {paragraphs.length ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p className="meta">No page text entered yet.</p>}
          </div>
          {splitId && (splitTitle || splitText) ? (
            <div className="card" style={{ marginTop: '1.25rem' }}>
              <h3>{splitTitle}</h3>
              <p>{splitText}</p>
            </div>
          ) : null}
        </article>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            saveWithStatus();
          }}
          className="form-grid two admin-panel admin-form"
        >
          <Field
            label="Page title"
            name="title"
            required
            value={title}
            onChange={(event) => {
              const next = event.target.value;
              setTitle(next);
              if (!slugTouched) setSlug(slugify(next));
            }}
          />
          <Field
            label="Web address"
            name="slug"
            required
            value={slug}
            hint={
              CORE_SLUGS.has(slug)
                ? 'Core site page — keep this web address unchanged so navigation links keep working.'
                : 'Filled in from the title. Visitors can open this page at /your-address.'
            }
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
          />
          <Field
            label="Visibility"
            name="status"
            as="select"
            value={status}
            options={visibility}
            hint="Hidden and Removed stay off the public site."
            onChange={(event) => setStatus(event.target.value)}
          />
          <Field
            label="Page wording"
            name="body"
            as="textarea"
            rows={12}
            value={body}
            className="span-2"
            hint="Leave a blank line between paragraphs. No HTML or code needed."
            onChange={(event) => setBody(event.target.value)}
          />
          {splitId ? (
            <>
              <Field label="Highlight box heading" name="splitTitle" value={splitTitle} onChange={(event) => setSplitTitle(event.target.value)} className="span-2" />
              <Field label="Highlight box wording" name="splitText" as="textarea" rows={3} value={splitText} onChange={(event) => setSplitText(event.target.value)} className="span-2" />
            </>
          ) : null}
          <Field label="Search engine title (optional)" name="seoTitle" value={seoTitle} onChange={(event) => setSeoTitle(event.target.value)} className="span-2" />
          <Field label="Search engine description (optional)" name="seoDescription" as="textarea" rows={3} value={seoDescription} onChange={(event) => setSeoDescription(event.target.value)} className="span-2" />
          {message ? <p className="notice span-2">{message}</p> : null}
          {error ? <p className="field-error span-2" role="alert">{error}</p> : null}
          <div className="span-2 admin-form-actions cluster">
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : isNew ? 'Create page' : 'Save changes'}</Button>
            {!isLive ? (
              <Button type="button" variant="secondary" disabled={saving} onClick={() => saveWithStatus('published')}>
                {saving ? 'Publishing…' : 'Save & show on website'}
              </Button>
            ) : null}
          </div>
        </form>
      )}
    </section>
  );
}
