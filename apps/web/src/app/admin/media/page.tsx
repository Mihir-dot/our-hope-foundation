'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';

type MediaItem = {
  id: string;
  url?: string;
  alt?: string;
  mime?: string;
  originalName?: string;
  bytes?: number;
};

function formatBytes(bytes?: number) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [alt, setAlt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);

  async function load() {
    const result = await clientFetch<MediaItem[]>('/admin/media?limit=50');
    setItems(result.data || []);
  }

  useEffect(() => {
    load().catch((err) => setError(errorText(err))).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!file || !file.type.startsWith('image/')) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function upload(event: React.FormEvent) {
    event.preventDefault();
    setNotice('');
    if (!file) {
      setError('Choose a JPEG, PNG, WebP image, or a PDF file first.');
      return;
    }
    if (file.type.startsWith('image/') && !alt.trim()) {
      setError('Please enter a short description (alt text) for this photo so visitors using screen readers know what it shows.');
      return;
    }
    setPending(true);
    setError('');
    try {
      const body = new FormData();
      body.set('file', file);
      body.set('alt', alt.trim());
      await clientFetch('/admin/media/upload', { method: 'POST', body });
      setFile(null);
      setAlt('');
      setNotice('Uploaded! You can now choose this file inside Team, Homepage, Programs, Events, Resources, or Stories.');
      await load();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setPending(false);
    }
  }

  async function remove(item: MediaItem) {
    if (!window.confirm(`Delete "${item.originalName || 'this file'}"? If it is attached to a page or profile, remove it there first.`)) return;
    setNotice('');
    setError('');
    try {
      await clientFetch(`/admin/media/${item.id}`, { method: 'DELETE' });
      setItems((current) => current.filter((row) => row.id !== item.id));
      setNotice('File deleted.');
    } catch (err) {
      setError(errorText(err));
    }
  }

  const filtered = search.trim()
    ? items.filter((item) =>
        `${item.originalName || ''} ${item.alt || ''}`.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : items;

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">Library</p>
          <h1>Media</h1>
          <p className="admin-effect-banner">
            <strong>Where this shows:</strong> Files uploaded here stay private to your library until you attach them to the Homepage, a Team profile, Program, Event, Resource, or Story using the visual picker.
          </p>
        </div>
      </header>

      <form onSubmit={upload} className="admin-panel form-grid two admin-form">
        <div className="field">
          <label htmlFor="file">Choose image or PDF</label>
          <input
            id="file"
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setError('');
            }}
          />
          <p className="field-hint">Photos: JPEG, PNG, or WebP (up to 5 MB). Documents: PDF (up to 25 MB).</p>
        </div>
        <Field
          label="Image description (alt text)"
          name="alt"
          value={alt}
          placeholder="Example: Families talking together at a community workshop"
          onChange={(event) => setAlt(event.target.value)}
          hint="Required for photos. Helps visitors who use screen readers."
        />
        {preview ? (
          <div className="span-2">
            <p className="eyebrow">Preview before upload</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt={alt || 'Selected preview'} className="media-upload-thumb" />
          </div>
        ) : null}
        {notice ? <p className="notice span-2">{notice}</p> : null}
        {error ? <p className="field-error span-2" role="alert">{error}</p> : null}
        <div className="span-2 admin-form-actions">
          <Button type="submit" disabled={pending}>{pending ? 'Uploading…' : 'Upload to library'}</Button>
        </div>
      </form>

      {items.length > 0 ? (
        <div className="admin-toolbar">
          <Field
            label="Search library"
            name="media-search"
            placeholder="Filter by file name or description…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      ) : null}

      {loading ? <Spinner label="Loading media" /> : null}
      {!loading && !items.length ? (
        <p className="notice">No files uploaded yet. Upload a JPEG, PNG, WebP photo or PDF above to attach to Team profiles, Programs, Resources, or Homepage.</p>
      ) : null}
      <div className="media-grid">
        {filtered.map((item) => (
          <article key={item.id} className="admin-panel media-card">
            {item.mime?.startsWith('image/') && item.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.url} alt={item.alt || ''} />
            ) : (
              <div className="media-pdf-badge">{item.mime === 'application/pdf' ? 'PDF Document' : item.mime}</div>
            )}
            <strong>{item.originalName || 'File'}</strong>
            <p className="meta">{item.alt || 'No description'}</p>
            {item.bytes ? <p className="meta">{formatBytes(item.bytes)}</p> : null}
            <div className="cluster">
              {item.url ? (
                <a href={item.url} target="_blank" rel="noreferrer" className="btn btn-secondary btn-small">
                  Open ↗
                </a>
              ) : null}
              <button type="button" className="btn btn-ghost btn-small" onClick={() => remove(item)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
