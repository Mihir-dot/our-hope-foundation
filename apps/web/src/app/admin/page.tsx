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

type ActionIcon = 'home' | 'team' | 'program' | 'event' | 'menu' | 'media';

const QUICK_ACTIONS: { title: string; text: string; href: string; tone: 'teal' | 'sage' | 'coral'; icon: ActionIcon }[] = [
  { title: 'Edit Homepage', text: 'Update Hero, Who We Are, Mission, Vision, Values & Donate banner', href: '/admin/pages', tone: 'teal', icon: 'home' },
  { title: 'Manage Our Team', text: 'Add approved team names, roles, photos and biographies', href: '/admin/team', tone: 'coral', icon: 'team' },
  { title: 'Add a Program', text: 'Publish a workshop or webinar to /programs and Homepage', href: '/admin/programs/new', tone: 'sage', icon: 'program' },
  { title: 'Add an Event', text: 'Schedule an upcoming session with visitor registration', href: '/admin/events/new', tone: 'coral', icon: 'event' },
  { title: 'Update Navigation', text: 'Edit top menu, dropdowns, footer, or legal links', href: '/admin/menus', tone: 'teal', icon: 'menu' },
  { title: 'Upload Photos & PDFs', text: 'Add approved photographs and downloadable files', href: '/admin/media', tone: 'sage', icon: 'media' },
];

function QuickGlyph({ kind }: { kind: ActionIcon }) {
  const p = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.85,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };
  switch (kind) {
    case 'home':
      return (
        <svg {...p}>
          <path d="M4 10.5L12 4l8 6.5V20a1 1 0 01-1 1h-5v-6h-4v6H5a1 1 0 01-1-1v-9.5z" />
        </svg>
      );
    case 'team':
      return (
        <svg {...p}>
          <circle cx="9" cy="8.5" r="2.8" />
          <circle cx="16.5" cy="9.5" r="2.2" />
          <path d="M3.5 19c1.2-3.2 3.5-4.7 5.8-4.7s4.6 1.5 5.8 4.7" />
          <path d="M15 19c.7-1.7 1.9-2.6 3.3-2.6 1.2 0 2.2.6 2.7 1.6" />
        </svg>
      );
    case 'program':
      return (
        <svg {...p}>
          <path d="M3 10l9-5.5L21 10l-9 5.5L3 10z" />
          <path d="M7 12.5V17c0 1.2 2.3 2.5 5 2.5s5-1.3 5-2.5v-4.5" />
        </svg>
      );
    case 'event':
      return (
        <svg {...p}>
          <rect x="3.5" y="5.5" width="17" height="15" rx="2.5" />
          <path d="M3.5 10h17M8 3.5v4M16 3.5v4" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...p}>
          <path d="M4.5 7h15M4.5 12h15M4.5 17h10" />
        </svg>
      );
    case 'media':
    default:
      return (
        <svg {...p}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <circle cx="9" cy="10.5" r="1.5" />
          <path d="M12.2 14.8l2.2-2.8 3.1 3.8H7.8l2.2-2.5 2.2 1.5z" />
        </svg>
      );
  }
}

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
      <header className="admin-hero-banner">
        <div>
          <p className="admin-hero-pill">Staff workspace · Our Hope Foundation</p>
          <h1>Staff Dashboard</h1>
          <p className="admin-hero-lede">
            Manage every section of the public website without code. Only items marked{' '}
            <strong>On the website</strong> are visible to visitors.
          </p>
        </div>
        <div className="cluster admin-actions">
          <Link href="/admin/pages" className="btn btn-primary btn-glow">
            Edit Homepage →
          </Link>
          <a href="/" target="_blank" rel="noreferrer" className="btn btn-secondary btn-on-dark">
            Open public website ↗
          </a>
        </div>
      </header>

      <article className="admin-panel admin-howto">
        <div className="admin-panel-head">
          <h2>What would you like to update?</h2>
          <span className="meta">Pick any area below — no coding needed</span>
        </div>
        <div className="quick-actions-grid">
          {QUICK_ACTIONS.map((action) => (
            <Link key={action.href + action.title} href={action.href} className={`quick-action-card tone-${action.tone}`}>
              <span className={`quick-action-icon tone-${action.tone}`} aria-hidden>
                <QuickGlyph kind={action.icon} />
              </span>
              <span className="quick-action-copy">
                <strong>{action.title}</strong>
                <span className="meta">{action.text}</span>
              </span>
              <span className="quick-action-arrow" aria-hidden>→</span>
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
              Donations →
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
            <p className="meta">No completed gifts recorded in this window yet.</p>
          )}
        </article>

        <article className="admin-panel">
          <div className="admin-panel-head">
            <h2>Recent enquiries</h2>
            <Link href="/admin/enquiries" className="view-all">
              View all →
            </Link>
          </div>
          {data.recentEnquiries.length === 0 ? (
            <p className="meta">No messages yet. Visitor messages from Contact Us and Get Involved will appear here.</p>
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
