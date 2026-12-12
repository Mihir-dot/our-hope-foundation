'use client';

import { useEffect, useState } from 'react';
import { Badge, statusTone } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, downloadAuthed, errorText } from '@/lib/api';
import { formatSydneyDate, labelize } from '@/lib/format';

type Subscriber = { id: string; email: string; status: string; createdAt?: string; confirmedAt?: string };

export default function SubscribersPage() {
  const [rows, setRows] = useState<Subscriber[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  async function load(query = q, nextStatus = status) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (query.trim()) params.set('q', query.trim());
      if (nextStatus) params.set('status', nextStatus);
      const result = await clientFetch<Subscriber[]>(`/admin/subscribers?${params}`);
      setRows(result.data || []);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load('', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function remove(row: Subscriber) {
    if (!window.confirm(`Remove ${row.email} from the subscriber list?`)) return;
    setError('');
    setNotice('');
    try {
      await clientFetch(`/admin/subscribers/${row.id}`, { method: 'DELETE' });
      setRows((current) => current.filter((item) => item.id !== row.id));
      setNotice('Subscriber removed.');
    } catch (err) {
      setError(errorText(err));
    }
  }

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">Audience</p>
          <h1>Subscribers</h1>
          <p className="admin-effect-banner">
            <strong>Where this comes from:</strong> People who subscribe using the homepage Newsletter &amp; Contact box or the footer form appear here. This list does not change the public form.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => downloadAuthed('/admin/subscribers.csv', 'subscribers.csv').catch((err) => setError(errorText(err)))}
        >
          Download CSV
        </button>
      </header>

      <div className="admin-toolbar">
        <form
          className="admin-search"
          onSubmit={(event) => {
            event.preventDefault();
            load(q, status);
          }}
        >
          <Field label="Search email" name="q" value={q} onChange={(event) => setQ(event.target.value)} />
          <button className="btn btn-secondary" type="submit">Search</button>
        </form>
        <div className="field admin-filter">
          <label htmlFor="sub-status">Status</label>
          <select
            id="sub-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              load(q, event.target.value);
            }}
          >
            <option value="">All</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending confirmation</option>
            <option value="unsubscribed">Unsubscribed</option>
          </select>
        </div>
      </div>

      {notice ? <p className="notice">{notice}</p> : null}
      {error ? <p className="notice bad" role="alert">{error}</p> : null}
      {loading ? <Spinner label="Loading subscribers" /> : null}
      {!loading && rows.length === 0 ? <EmptyState title="No subscribers found" /> : null}
      {rows.length ? (
        <div className="table-wrap admin-panel">
          <table className="data">
            <thead>
              <tr>
                <th>Email</th>
                <th>Status</th>
                <th>Confirmed</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.email}</td>
                  <td><Badge tone={statusTone(row.status)}>{labelize(row.status)}</Badge></td>
                  <td>{formatSydneyDate(row.confirmedAt, false) || '—'}</td>
                  <td>{formatSydneyDate(row.createdAt, false)}</td>
                  <td>
                    <button type="button" className="btn btn-ghost btn-small" onClick={() => remove(row)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
