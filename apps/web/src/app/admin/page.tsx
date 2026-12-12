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
  pathways?: number;
  resources: number;
  stories: number;
  events: number;
  team?: number;
  enquiriesNew: number;
  subscribers: number;
  registrations: number;
  donations: { count: number; amountCents: number };
  donationSeries: { year: number; month: number; amountCents: number; count: number }[];
  recentEnquiries: Enquiry[];
};

const QUICK_ACTIONS = [
  { title: 'Edit Homepage', text: 'Update Hero, Who We Are, Mission, Vision, Values & Donate banner', href: '/admin/pages' },
  { title: 'Manage Our Team', text: 'Add approved team names, roles, photos and biographies', href: '/admin/team' },
  { title: 'Add a Program', text: 'Publish a workshop or webinar to /programs and Homepage', href: '/admin/programs/new' },
  { title: 'Add an Event', text: 'Schedule an upcoming session with registration', href: '/admin/events/new' },
  { title: 'Update Navigation', text: 'Change top menu, dropdowns, footer, or legal links', href: '/admin/menus' },
  { title: 'Upload Photos & PDFs', text: 'Add approved photographs and downloadable files', href: '/admin/media' },
];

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

  const tiles: [string, number, string][] = [
    ['Live pages', data.pages, '/admin/pages'],
    ['Team members', data.team ?? 0, '/admin/team'],
    ['Programs', data.programs, '/admin/programs'],
    ['Learning pathways', data.pathways ?? 0, '/admin/pathways'],
    ['Events', data.events, '/admin/events'],
    ['Resources', data.resources, '/admin/resources'],
    ['Stories', data.stories, '/admin/stories'],
    ['New enquiries', data.enquiriesNew, '/admin/enquiries'],
    ['Subscribers', data.subscribers, '/admin/subscribers'],
    ['Event registrations', data.registrations, '/admin/events'],
  ];

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">Welcome</p>
          <h1>Staff Dashboard</h1>
          <p className="lede">Manage every part of the Our Hope Foundation website. Only items set to <strong>On the website</strong> are visible to visitors.</p>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="btn btn-secondary">
          Open public website ↗
        </a>
      </header>

      <article className="admin-panel admin-howto">
        <h2>What would you like to update?</h2>
        <div className="quick-actions-grid">
          {QUICK_ACTIONS.map((action) => (
            <Link key={action.href + action.title} href={action.href} className="quick-action-card">
              <strong>{action.title} →</strong>
              <span className="meta">{action.text}</span>
            </Link>
          ))}
        </div>
      </article>

      <div className="kpi-grid">
        {tiles.map(([label, value, href]) => (
          <Link key={label} href={href} className="kpi-card">
            <p className="kpi-label">{label}</p>
            <p className="kpi-value">{value}</p>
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
            <p>No completed gifts recorded in this window yet.</p>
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
            <p>No messages yet. Visitor messages from Contact Us and Get Involved will appear here.</p>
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
