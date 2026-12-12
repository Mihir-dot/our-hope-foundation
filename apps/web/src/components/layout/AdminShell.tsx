'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { HopeLogo } from '@/components/brand/HopeLogo';
import { Badge } from '@/components/ui/Badge';
import type { SessionUser } from '@/lib/types';

type NavIcon =
  | 'dashboard'
  | 'pages'
  | 'menus'
  | 'programs'
  | 'pathways'
  | 'events'
  | 'resources'
  | 'stories'
  | 'speakers'
  | 'team'
  | 'media'
  | 'donations'
  | 'enquiries'
  | 'subscribers'
  | 'users'
  | 'settings'
  | 'audit';

const NAV: { href: string; label: string; icon: NavIcon; roles: SessionUser['role'][]; group?: string }[] = [
  { href: '/admin', label: 'Dashboard', icon: 'dashboard', roles: ['owner', 'admin', 'editor', 'finance'], group: 'Start' },
  { href: '/admin/pages', label: 'Pages', icon: 'pages', roles: ['owner', 'admin', 'editor'], group: 'Site' },
  { href: '/admin/menus', label: 'Menus', icon: 'menus', roles: ['owner', 'admin', 'editor'] },
  { href: '/admin/media', label: 'Media', icon: 'media', roles: ['owner', 'admin', 'editor'] },
  { href: '/admin/programs', label: 'Programs', icon: 'programs', roles: ['owner', 'admin', 'editor'], group: 'Content' },
  { href: '/admin/pathways', label: 'Pathways', icon: 'pathways', roles: ['owner', 'admin', 'editor'] },
  { href: '/admin/events', label: 'Events', icon: 'events', roles: ['owner', 'admin', 'editor'] },
  { href: '/admin/resources', label: 'Resources', icon: 'resources', roles: ['owner', 'admin', 'editor'] },
  { href: '/admin/stories', label: 'Stories', icon: 'stories', roles: ['owner', 'admin', 'editor'] },
  { href: '/admin/speakers', label: 'Speakers', icon: 'speakers', roles: ['owner', 'admin', 'editor'] },
  { href: '/admin/team', label: 'Team', icon: 'team', roles: ['owner', 'admin', 'editor'] },
  { href: '/admin/donations', label: 'Donations', icon: 'donations', roles: ['owner', 'admin', 'finance'], group: 'Inbox' },
  { href: '/admin/enquiries', label: 'Enquiries', icon: 'enquiries', roles: ['owner', 'admin'] },
  { href: '/admin/subscribers', label: 'Subscribers', icon: 'subscribers', roles: ['owner', 'admin'] },
  { href: '/admin/users', label: 'Users', icon: 'users', roles: ['owner'], group: 'Admin' },
  { href: '/admin/settings', label: 'Settings', icon: 'settings', roles: ['owner'] },
  { href: '/admin/audit', label: 'Audit', icon: 'audit', roles: ['owner', 'admin'], group: 'Admin' },
];

function NavGlyph({ name }: { name: NavIcon }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    className: 'admin-nav-glyph',
  };

  switch (name) {
    case 'dashboard':
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
          <rect x="13.5" y="3.5" width="7" height="4.5" rx="1.5" />
          <rect x="13.5" y="10.5" width="7" height="10" rx="1.5" />
          <rect x="3.5" y="13" width="7" height="7.5" rx="1.5" />
        </svg>
      );
    case 'pages':
      return (
        <svg {...common}>
          <path d="M7 3.5h7.2L19 8.3V20a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V5A1.5 1.5 0 0 1 7 3.5Z" />
          <path d="M14 3.5V8h4.8" />
          <path d="M9 12h6M9 15.5h6" />
        </svg>
      );
    case 'menus':
      return (
        <svg {...common}>
          <path d="M4.5 7h15M4.5 12h15M4.5 17h10" />
        </svg>
      );
    case 'programs':
      return (
        <svg {...common}>
          <path d="M4.5 7.5h15v11a1.5 1.5 0 0 1-1.5 1.5h-12a1.5 1.5 0 0 1-1.5-1.5v-11Z" />
          <path d="M8 7.5V5.8a1.3 1.3 0 0 1 1.3-1.3h5.4A1.3 1.3 0 0 1 16 5.8v1.7" />
          <path d="M9.5 13.5h5M9.5 16.5h3.5" />
        </svg>
      );
    case 'pathways':
      return (
        <svg {...common}>
          <circle cx="6" cy="7" r="2.2" />
          <circle cx="18" cy="12" r="2.2" />
          <circle cx="8" cy="18" r="2.2" />
          <path d="M8 8.8 16.2 11.2M16.2 13.5 9.8 16.5" />
        </svg>
      );
    case 'events':
      return (
        <svg {...common}>
          <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
          <path d="M3.5 10h17M8 3.5v4M16 3.5v4" />
          <path d="M8.5 14h2M13.5 14h2M8.5 17h2" />
        </svg>
      );
    case 'resources':
      return (
        <svg {...common}>
          <path d="M5 5.5h5.2a2 2 0 0 1 1.5.7l.3.3a2 2 0 0 0 1.5.7H19a1.5 1.5 0 0 1 1.5 1.5V18A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18V7A1.5 1.5 0 0 1 5 5.5Z" />
        </svg>
      );
    case 'stories':
      return (
        <svg {...common}>
          <path d="M6 4.5h9.5A2 2 0 0 1 17.5 6.5v13l-4-2.2-4 2.2V6.5A2 2 0 0 0 7.5 4.5" />
          <path d="M6 4.5A2 2 0 0 0 4 6.5v13l3.5-1.8" />
        </svg>
      );
    case 'speakers':
      return (
        <svg {...common}>
          <path d="M8 10.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
          <path d="M3.8 19a4.2 4.2 0 0 1 8.4 0" />
          <path d="M15.5 9.5v5M18.5 8v8M21 10.2v3.6" />
        </svg>
      );
    case 'team':
      return (
        <svg {...common}>
          <circle cx="9" cy="8.5" r="2.6" />
          <circle cx="16" cy="9" r="2.2" />
          <path d="M3.8 18.5a5.2 5.2 0 0 1 10.4 0" />
          <path d="M14 18.5a4.2 4.2 0 0 1 6.5-.4" />
        </svg>
      );
    case 'media':
      return (
        <svg {...common}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
          <circle cx="9" cy="11" r="1.6" />
          <path d="M12.2 14.8 14.4 12l3.1 3.8H7.8l2.2-2.5 2.2 1.5Z" />
        </svg>
      );
    case 'donations':
      return (
        <svg {...common}>
          <path d="M12 20.2S4.8 15.2 4.8 9.8A3.7 3.7 0 0 1 12 7.4a3.7 3.7 0 0 1 7.2 2.4c0 5.4-7.2 10.4-7.2 10.4Z" />
        </svg>
      );
    case 'enquiries':
      return (
        <svg {...common}>
          <path d="M5 5.5h14A1.5 1.5 0 0 1 20.5 7v8A1.5 1.5 0 0 1 19 16.5h-5.2L9 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5Z" />
          <path d="M8.5 10h7M8.5 13h4.5" />
        </svg>
      );
    case 'subscribers':
      return (
        <svg {...common}>
          <rect x="3.5" y="6" width="17" height="12" rx="2" />
          <path d="M4 8.2 12 13l8-4.8" />
        </svg>
      );
    case 'users':
      return (
        <svg {...common}>
          <circle cx="9" cy="8.5" r="2.6" />
          <circle cx="16.5" cy="9.5" r="2" />
          <path d="M3.8 18.5a5.2 5.2 0 0 1 10.4 0" />
          <path d="M14.2 18.5a4 4 0 0 1 6 0" />
        </svg>
      );
    case 'settings':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M5.9 5.9l1.6 1.6M16.5 16.5l1.6 1.6M18.1 5.9l-1.6 1.6M7.5 16.5l-1.6 1.6" />
        </svg>
      );
    case 'audit':
      return (
        <svg {...common}>
          <path d="M8 4.5h8l3.5 3.5V19A1.5 1.5 0 0 1 18 20.5H8A1.5 1.5 0 0 1 6.5 19V6A1.5 1.5 0 0 1 8 4.5Z" />
          <path d="M16 4.5V8h3.5" />
          <path d="M9.5 12.5h5M9.5 15.5h5M9.5 9.5h2.5" />
        </svg>
      );
    default:
      return null;
  }
}

export function AdminShell({
  children,
  user,
  onSignOut,
}: {
  children: React.ReactNode;
  user: SessionUser;
  onSignOut: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const links = NAV.filter((item) => item.roles.includes(user.role));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const navId = useId();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    // Warm nearby admin routes so clicks feel instant.
    for (const item of NAV) {
      if (!item.roles.includes(user.role)) continue;
      router.prefetch(item.href);
    }
  }, [router, user.role]);

  useEffect(() => {
    document.body.classList.toggle('admin-nav-open', mobileOpen);
    return () => document.body.classList.remove('admin-nav-open');
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const nav = (
    <nav className="admin-nav" aria-label="Admin" id={navId}>
      {links.map((item, index) => {
        const active =
          item.href === '/admin'
            ? pathname === '/admin'
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const showGroup = Boolean(item.group) && (index === 0 || links[index - 1]?.group !== item.group);
        return (
          <div key={item.href}>
            {showGroup && item.group ? <p className="admin-nav-group">{item.group}</p> : null}
            <Link
              href={item.href}
              className="admin-nav-link"
              aria-current={active ? 'page' : undefined}
              title={item.label}
              prefetch
              onMouseEnter={() => router.prefetch(item.href)}
              onFocus={() => router.prefetch(item.href)}
              onClick={() => setMobileOpen(false)}
            >
              <span className="admin-nav-icon" aria-hidden>
                <NavGlyph name={item.icon} />
              </span>
              <span className="admin-nav-label">{item.label}</span>
            </Link>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className={`admin-shell ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-drawer-open' : ''}`}>
      <header className="admin-topbar">
        <button
          type="button"
          className="admin-icon-btn"
          aria-expanded={mobileOpen}
          aria-controls={navId}
          onClick={() => setMobileOpen((open) => !open)}
        >
          <span className="admin-burger" aria-hidden>
            <span />
            <span />
            <span />
          </span>
          <span className="sr-only">{mobileOpen ? 'Close menu' : 'Open menu'}</span>
        </button>
        <Link href="/admin" className="admin-topbar-brand">
          <HopeLogo variant="mark" decorative className="admin-mark" />
          <span>Our Hope Staff</span>
        </Link>
        <div className="admin-topbar-meta">
          <Badge tone="info">{user.role}</Badge>
          <button type="button" className="btn btn-secondary btn-small" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </header>

      {mobileOpen ? (
        <button
          type="button"
          className="admin-backdrop"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside className="admin-side" aria-label="Admin navigation">
        <div className="admin-side-head">
          <Link href="/admin" className="admin-brand" onClick={() => setMobileOpen(false)}>
            <HopeLogo variant="mark" decorative className="admin-mark" />
            <span className="admin-brand-text">
              <strong>Our Hope</strong>
              <small>Staff workspace</small>
            </span>
          </Link>
          <button
            type="button"
            className="admin-icon-btn admin-collapse-btn"
            aria-pressed={collapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((value) => !value)}
          >
            <span className="admin-collapse-chevron" aria-hidden />
          </button>
        </div>
        {nav}
        <div className="admin-user">
          <div className="admin-user-copy">
            <strong>{user.name}</strong>
            <span className="meta">{user.email}</span>
          </div>
          <Badge tone="info">{user.role}</Badge>
          <button type="button" className="btn btn-secondary btn-small" onClick={onSignOut}>
            Sign out
          </button>
          <Link href="/" className="admin-public-link">
            View public site
          </Link>
        </div>
      </aside>

      <main id="main" className="admin-main">
        {children}
      </main>
    </div>
  );
}
