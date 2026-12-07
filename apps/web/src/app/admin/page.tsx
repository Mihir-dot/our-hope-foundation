'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge, statusTone } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';
import { formatAUD, formatSydneyDate, labelize } from '@/lib/format';
import type { Enquiry } from '@/lib/types';

type Dashboard = {
  pages: number;
  programs: number;
  resources: number;
  stories: number;
  events: number;
  enquiriesNew: number;
  subscribers: number;
  registrations: number;
  donations: { count: number; amountCents: number };
  donationSeries: { year: number; month: number; amountCents: number; count: number }[];
  recentEnquiries: Enquiry[];
};

const tiles = [
  ['pages', 'Pages', '/admin/pages'],
  ['programs', 'Programs', '/admin/programs'],
  ['resources', 'Resources', '/admin/resources'],
  ['stories', 'Stories', '/admin/stories'],
  ['events', 'Events', '/admin/events'],
  ['enquiriesNew', 'New enquiries', '/admin/enquiries'],
  ['subscribers', 'Subscribers', '/admin/subscribers'],
  ['registrations', 'Registrations', '/admin/events'],
] as const;

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    clientFetch<Dashboard>('/admin/dashboard')
      .then((result) => setData(result.data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) {
    return (
      <p className="notice bad" role="alert">
        {error}
      </p>
    );
  }
  if (!data) return <Spinner label="Loading the dashboard" />;
  const max = Math.max(...data.donationSeries.map((row) => row.amountCents), 1);

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Dashboard</h1>
          <p className="lede">What families can already read, and what still needs a reply.</p>
        </div>
      </header>

      <div className="kpi-grid">
        {tiles.map(([key, label, href]) => (
          <Link key={key} href={href} className="kpi-card">
            <p className="kpi-label">{label}</p>
            <p className="kpi-value">{data[key]}</p>
          </Link>
        ))}
        <Link href="/admin/donations" className="kpi-card">
          <p className="kpi-label">Gifts received</p>
          <p className="kpi-value money">{formatAUD(data.donations.amountCents)}</p>
          <p className="meta">{data.donations.count} succeeded</p>
        </Link>
      </div>

      <div className="admin-panels">
        <article className="admin-panel">
          <div className="admin-panel-head">
            <h2>Gifts, last twelve months</h2>
            <Link href="/admin/donations" className="view-all">
              Donations
            </Link>
          </div>
          {data.donationSeries.length ? (
            <>
              <div className="bars" aria-hidden="true">
                {data.donationSeries.map((row) => (
                  <span
                    key={`${row.year}-${row.month}`}
                    style={{ height: `${Math.max(8, (row.amountCents / max) * 100)}%` }}
                    title={`${row.month}/${row.year} ${formatAUD(row.amountCents)}`}
                  />
                ))}
              </div>
              <ul className="admin-series meta">
                {data.donationSeries.map((row) => (
                  <li key={`${row.year}-${row.month}`}>
                    {row.month}/{row.year}: {formatAUD(row.amountCents)} · {row.count}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>No succeeded gifts in this window yet.</p>
          )}
        </article>

        <article className="admin-panel">
          <div className="admin-panel-head">
            <h2>Recent enquiries</h2>
            <Link href="/admin/enquiries" className="view-all">
              View all
            </Link>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <p>No enquiries yet.</p>
          ) : (
            <ul className="admin-feed">
              {data.recentEnquiries.map((item) => (
                <li key={item.id}>
                  <Link href={`/admin/enquiries/${item.id}`}>{item.name || 'Enquiry'}</Link>
                  <span className="meta">
                    {labelize(item.type || 'general')} · {formatSydneyDate(item.createdAt)}
                  </span>
                  <Badge tone={statusTone(item.status)}>{labelize(item.status || 'new')}</Badge>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </section>
  );
}
