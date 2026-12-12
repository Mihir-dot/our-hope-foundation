'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';

export type MediaItem = {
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

export function MediaField({
  label,
  name,
  hint,
  value,
  fallbackPreview,
  disabled = false,
  onChange,
}: {
  label: string;
  name: string;
  hint?: string;
  value: string;
  fallbackPreview?: string;
  disabled?: boolean;
  onChange: (value: string, item?: MediaItem | null) => void;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [open, setOpen] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadAlt, setUploadAlt] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState('');
  const [error, setError] = useState('');

  const selected = items.find((item) => item.id === value);

  async function fetchItems() {
    setLoading(true);
    try {
      const result = await clientFetch<MediaItem[]>('/admin/media?limit=50');
      setItems(result.data || []);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    if (!uploadFile || !uploadFile.type.startsWith('image/')) {
      setUploadPreview('');
      return;
    }
    const url = URL.createObjectURL(uploadFile);
    setUploadPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [uploadFile]);

  async function doUpload() {
    if (!uploadFile) {
      setError('Choose a JPEG, PNG, WebP image, or a PDF file first.');
      return;
    }
    if (uploadFile.type.startsWith('image/') && !uploadAlt.trim()) {
      setError('Please describe the photo in a few words (alt text) so visitors using screen readers know what it shows.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const body = new FormData();
      body.set('file', uploadFile);
      body.set('alt', uploadAlt.trim());
      const created = await clientFetch<MediaItem>('/admin/media/upload', { method: 'POST', body });
      setItems((current) => [created.data, ...current]);
      onChange(created.data.id, created.data);
      setUploadFile(null);
      setUploadAlt('');
      setShowUpload(false);
      setOpen(false);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setUploading(false);
    }
  }

  const filtered = search.trim()
    ? items.filter((item) =>
        `${item.originalName || ''} ${item.alt || ''}`.toLowerCase().includes(search.trim().toLowerCase()),
      )
    : items;

  const previewUrl =
    value && selected?.mime?.startsWith('image/') && selected.url
      ? selected.url
      : value && !selected
        ? `/api/v1/media/local/${value}`
        : !value && fallbackPreview
          ? fallbackPreview
          : '';

  return (
    <div className="media-field">
      <div className="media-field-head">
        <label htmlFor={name}>{label}</label>
        <Link href="/admin/media" className="view-all">
          Full Media library
        </Link>
      </div>
      <div className="media-field-current">
        <div className="media-field-preview-row">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={selected?.alt || ''} />
          ) : value ? (
            <span className="media-field-file">{selected?.originalName || selected?.mime || 'Selected file'}</span>
          ) : (
            <span className="meta">No custom file chosen</span>
          )}
          <div className="media-field-meta">
            {value ? (
              <>
                <strong>{selected?.originalName || 'Selected media file'}</strong>
                {selected?.alt ? <span className="meta">{selected.alt}</span> : null}
                {selected?.bytes ? <span className="meta">{formatBytes(selected.bytes)}</span> : null}
              </>
            ) : fallbackPreview ? (
              <span className="meta">Showing default site photo until you choose one.</span>
            ) : (
              <span className="meta">Choose from your library or upload a new file below.</span>
            )}
          </div>
        </div>
        <div className="cluster">
          <button
            type="button"
            className="btn btn-secondary btn-small"
            disabled={disabled}
            onClick={() => {
              setOpen((current) => !current);
              setShowUpload(false);
            }}
          >
            {open ? 'Hide library' : value ? 'Change from library' : 'Choose from Media'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-small"
            disabled={disabled}
            onClick={() => {
              setShowUpload((current) => !current);
              setOpen(false);
            }}
          >
            {showUpload ? 'Cancel upload' : 'Upload new file'}
          </button>
          {value ? (
            <button
              type="button"
              className="btn btn-ghost btn-small"
              disabled={disabled}
              onClick={() => onChange('', null)}
            >
              Remove
            </button>
          ) : null}
        </div>
      </div>
      {hint ? <p className="field-hint">{hint}</p> : null}
      {error ? <p className="field-error" role="alert">{error}</p> : null}

      {showUpload ? (
        <div className="media-picker">
          <p className="eyebrow">Upload and attach immediately</p>
          <div className="form-grid two" style={{ marginTop: '0.5rem' }}>
            <div className="field">
              <label htmlFor={`${name}-upload-file`}>Choose file (JPEG, PNG, WebP, or PDF)</label>
              <input
                id={`${name}-upload-file`}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(event) => {
                  setUploadFile(event.target.files?.[0] ?? null);
                  setError('');
                }}
              />
            </div>
            <div className="field">
              <label htmlFor={`${name}-upload-alt`}>Image description (required for photos)</label>
              <input
                id={`${name}-upload-alt`}
                type="text"
                placeholder="Example: Parent and child smiling at a workshop"
                value={uploadAlt}
                onChange={(event) => setUploadAlt(event.target.value)}
              />
            </div>
          </div>
          {uploadPreview ? (
            <div style={{ marginTop: '0.6rem' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={uploadPreview} alt={uploadAlt || 'Preview'} className="media-upload-thumb" />
            </div>
          ) : null}
          <div className="cluster" style={{ marginTop: '0.75rem' }}>
            <button type="button" className="btn btn-primary btn-small" disabled={uploading} onClick={doUpload}>
              {uploading ? 'Uploading…' : 'Upload & use this file'}
            </button>
          </div>
        </div>
      ) : null}

      {open ? (
        <div className="media-picker">
          <div className="field" style={{ marginBottom: '0.55rem' }}>
            <label htmlFor={`${name}-search`}>Find a file</label>
            <input
              id={`${name}-search`}
              type="text"
              placeholder="Search by file name or description…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          {loading ? <Spinner label="Loading media" /> : null}
          {!loading && !filtered.length ? (
            <p className="meta">
              No matching files found. Click <strong>Upload new file</strong> above to add one right here.
            </p>
          ) : null}
          <div className="media-picker-grid">
            {filtered.map((item) => {
              const active = item.id === value;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`media-picker-item${active ? ' is-active' : ''}`}
                  disabled={disabled}
                  onClick={() => {
                    onChange(item.id, item);
                    setOpen(false);
                  }}
                >
                  {item.mime?.startsWith('image/') && item.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.url} alt={item.alt || ''} />
                  ) : (
                    <span className="meta">{item.mime === 'application/pdf' ? 'PDF document' : item.mime || 'File'}</span>
                  )}
                  <strong>{item.originalName || item.alt || 'File'}</strong>
                  {item.alt ? <span className="meta">{item.alt}</span> : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
      <input type="hidden" id={name} name={name} value={value} readOnly />
    </div>
  );
}
