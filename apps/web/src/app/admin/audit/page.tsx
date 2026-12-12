'use client';

import { useEffect, useState } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';
import { formatSydneyDate } from '@/lib/format';

type AuditRow = {
  id?: string;
  action?: string;
  entity?: string;
  entityId?: string;
  summary?: string;
  actorName?: string;
  actorEmail?: string;
  ip?: string;
  at?: string;
};

export default function AuditPage() {
  const [rows, setRows] = useState<AuditRow[] | null>(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  async function load(query = q) {
    setError('');
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (query.trim()) params.set('q', query.trim());
      const result = await clientFetch<AuditRow[]>(`/admin/audit?${params}`);
      setRows(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(errorText(err));
      setRows([]);
    }
  }

  useEffect(() => {
    load('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">Security</p>
          <h1>Activity &amp; Audit Log</h1>
          <p className="admin-effect-banner">
            <strong>Internal log:</strong> Tracks staff sign-ins, edits, publishes, and deletions. Nothing here is shown on the public website.
          </p>
        </div>
      </header>

      <div className="admin-toolbar">
        <form
          className="admin-search"
          onSubmit={(event) => {
            event.preventDefault();
            load(q);
          }}
        >
          <Field label="Filter activity" name="q" placeholder="Search by action or section…" value={q} onChange={(event) => setQ(event.target.value)} />
          <button className="btn btn-secondary" type="submit">Filter</button>
        </form>
      </div>

      {error ? <p className="notice bad" role="alert">{error}</p> : null}
      {rows === null && !error ? <Spinner label="Loading activity log" /> : null}
      {rows !== null && rows.length === 0 && !error ? <EmptyState title="No matching activity yet" /> : null}
      {rows?.length ? (
        <div className="table-wrap admin-panel">
          <table className="data">
            <thead>
              <tr>
                <th>When (Sydney)</th>
                <th>Staff member</th>
                <th>Action</th>
                <th>Section</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id || index}>
                  <td>{formatSydneyDate(row.at)}</td>
                  <td>{row.actorName || row.actorEmail || 'System'}</td>
                  <td><code>{row.action}</code></td>
                  <td>{row.entity}</td>
                  <td>{row.summary || row.entityId || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
