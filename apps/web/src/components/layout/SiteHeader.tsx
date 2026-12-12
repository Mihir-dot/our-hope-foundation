'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { brand } from '@ohf/shared';
import { HopeLogo } from '@/components/brand/HopeLogo';
import { HeartPulse, MagneticButton } from '@/components/motion/MagneticButton';
import { primaryNav } from '@/lib/nav';
import type { MenuItem, SiteSettings } from '@/lib/types';

function hasChildren(item: MenuItem) {
  return Boolean(item.children?.length);
}

type MegaIconKind = 'compass' | 'school' | 'book' | 'heart' | 'file' | 'video' | 'calendar' | 'users' | 'mail';

function iconForLink(href: string, label: string): { kind: MegaIconKind; tone: 'teal' | 'sage' | 'coral'; hint: string } {
  const key = `${href} ${label}`.toLowerCase();
  if (key.includes('/learn') || key.includes('pathway')) {
    return { kind: 'school', tone: 'sage', hint: 'Curated reading paths by stage' };
  }
  if (key.includes('article')) {
    return { kind: 'file', tone: 'teal', hint: 'In-depth guides for families' };
  }
  if (key.includes('video') || key.includes('webinar-recording') || key.includes('download')) {
    return { kind: 'video', tone: 'coral', hint: 'Watch recordings & save files' };
  }
  if (key.includes('/resources')) {
    return { kind: 'book', tone: 'teal', hint: 'Tip sheets, PDFs & practical tools' };
  }
  if (key.includes('/stories')) {
    return { kind: 'heart', tone: 'coral', hint: 'Real moments shared by families' };
  }
  if (key.includes('/explore')) {
    return { kind: 'compass', tone: 'teal', hint: 'Pathways, resources & stories hub' };
  }
  if (key.includes('upcoming')) {
    return { kind: 'calendar', tone: 'coral', hint: 'Register for next live sessions' };
  }
  if (key.includes('past') || key.includes('/events')) {
    return { kind: 'calendar', tone: 'sage', hint: 'Browse community gatherings' };
  }
  if (key.includes('/programs/')) {
    return { kind: 'school', tone: 'teal', hint: 'Family education program' };
  }
  if (key.includes('/programs')) {
    return { kind: 'compass', tone: 'sage', hint: 'Browse all workshops & webinars' };
  }
  if (key.includes('volunteer')) {
    return { kind: 'heart', tone: 'coral', hint: 'Share your time with families' };
  }
  if (key.includes('partner')) {
    return { kind: 'users', tone: 'teal', hint: 'Collaborate with the Foundation' };
  }
  if (key.includes('/get-involved/support') || key.includes('donate')) {
    return { kind: 'heart', tone: 'sage', hint: 'Help fund practical education' };
  }
  if (key.includes('/get-involved') || key.includes('ways to help')) {
    return { kind: 'compass', tone: 'teal', hint: 'Volunteer, partner & support options' };
  }
  if (key.includes('/contact')) {
    return { kind: 'mail', tone: 'teal', hint: 'Send an enquiry to our team' };
  }
  if (key.includes('/about')) {
    return { kind: 'users', tone: 'sage', hint: 'Who we are & how we work' };
  }
  return { kind: 'compass', tone: 'teal', hint: 'Open page' };
}

function MegaGlyph({ kind }: { kind: MegaIconKind }) {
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
    case 'school':
      return (
        <svg {...p}>
          <path d="M3 10l9-5.5L21 10l-9 5.5L3 10z" />
          <path d="M7 12.5V17c0 1.2 2.3 2.5 5 2.5s5-1.3 5-2.5v-4.5" />
        </svg>
      );
    case 'book':
      return (
        <svg {...p}>
          <path d="M4.5 5.5h5.5a2.5 2.5 0 012.5 2.5v11a2 2 0 00-2-2H4.5V5.5z" />
          <path d="M19.5 5.5H14a2.5 2.5 0 00-2.5 2.5v11a2 2 0 012-2h6V5.5z" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...p}>
          <path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z" />
        </svg>
      );
    case 'file':
      return (
        <svg {...p}>
          <path d="M7 3.5h7l4.5 4.5V20a1.5 1.5 0 01-1.5 1.5H7A1.5 1.5 0 015.5 20V5A1.5 1.5 0 017 3.5z" />
          <path d="M14 3.5V8h4.5M9 12.5h6M9 16h4.5" />
        </svg>
      );
    case 'video':
      return (
        <svg {...p}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="M10 9.5l5 2.5-5 2.5v-5z" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...p}>
          <rect x="3.5" y="5.5" width="17" height="15" rx="2.5" />
          <path d="M3.5 10h17M8 3.5v4M16 3.5v4" />
        </svg>
      );
    case 'users':
      return (
        <svg {...p}>
          <circle cx="9" cy="8.5" r="2.8" />
          <circle cx="16.5" cy="9.5" r="2.2" />
          <path d="M3.5 19c1.2-3.2 3.5-4.7 5.8-4.7s4.6 1.5 5.8 4.7" />
          <path d="M15 19c.7-1.7 1.9-2.6 3.3-2.6 1.2 0 2.2.6 2.7 1.6" />
        </svg>
      );
    case 'mail':
      return (
        <svg {...p}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="M4.5 7.5L12 13l7.5-5.5" />
        </svg>
      );
    case 'compass':
    default:
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9" />
          <path d="M14.8 9.2l-2.3 5.5-5.5 2.3 2.3-5.5 5.5-2.3z" />
        </svg>
      );
  }
}

export function SiteHeader({ items, settings = null }: { items?: MenuItem[]; settings?: SiteSettings | null }) {
  const source = (items?.length ? items : primaryNav).filter((item) => item.href !== '/donate');
  const brandName = settings?.legalName || brand.legalName;
  const brandSub = settings?.tagline?.split('·').slice(0, 2).join(' · ').trim() || 'Nurturing abilities · Inspiring futures';
  const [scrolled, setScrolled] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const mobileRef = useRef<HTMLDetailsElement>(null);
  const panelId = useId();
  const pathname = usePathname();

  const clearCloseTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimer.current = setTimeout(() => setOpenKey(null), 150);
  }, []);

  const openPanel = useCallback((key: string) => {
    clearCloseTimer();
    setOpenKey(key);
  }, []);

  const closeMobile = useCallback(() => {
    if (mobileRef.current) mobileRef.current.open = false;
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const syncHeaderHeight = () => {
      if (!rootRef.current) return;
      document.documentElement.style.setProperty(
        '--site-header-h',
        `${rootRef.current.offsetHeight}px`,
      );
    };
    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight);
    return () => window.removeEventListener('resize', syncHeaderHeight);
  }, [mobileOpen, scrolled]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenKey(null);
        closeMobile();
      }
    };
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpenKey(null);
        closeMobile();
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, [closeMobile]);

  useEffect(() => {
    document.body.classList.toggle('nav-mobile-open', mobileOpen);
    return () => document.body.classList.remove('nav-mobile-open');
  }, [mobileOpen]);

  useEffect(() => {
    setOpenKey(null);
    closeMobile();
  }, [pathname, closeMobile]);

  useEffect(() => () => clearCloseTimer(), []);

  const openItem = source.find((item) => `${item.label}:${item.href}` === openKey);

  return (
    <header
      ref={rootRef}
      className={`site-header ${scrolled ? 'is-scrolled' : ''} ${openKey || mobileOpen ? 'is-open' : ''}`}
      onMouseLeave={scheduleClose}
    >
      <div className="container header-inner">
        <Link href="/" className="brand-lockup" onFocus={() => setOpenKey(null)}>
          <HopeLogo variant="mark" decorative className="brand-mark" />
          <span>
            <strong>{brandName}</strong>
            <small>{brandSub}</small>
          </span>
        </Link>

        <nav className="nav-desktop" aria-label="Primary" onMouseEnter={clearCloseTimer}>
          {source.map((item) => {
            const key = `${item.label}:${item.href}`;
            const nested = hasChildren(item);
            const isOpen = openKey === key;
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            if (!nested) {
              return (
                <div className="nav-item" key={key}>
                  <Link
                    className="nav-trigger"
                    href={item.href}
                    prefetch
                    aria-current={active ? 'page' : undefined}
                    onMouseEnter={() => setOpenKey(null)}
                  >
                    {item.label}
                  </Link>
                </div>
              );
            }

            return (
              <div
                className="nav-item"
                key={key}
                onMouseEnter={() => openPanel(key)}
              >
                <button
                  type="button"
                  className="nav-trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      openPanel(key);
                    }
                  }}
                  onClick={() => setOpenKey((current) => (current === key ? null : key))}
                >
                  {item.label}
                  <span className="nav-chevron" aria-hidden />
                </button>
              </div>
            );
          })}
        </nav>

        <details
          ref={mobileRef}
          className="nav-mobile"
          onToggle={(event) => {
            setMobileOpen((event.currentTarget as HTMLDetailsElement).open);
            setOpenKey(null);
          }}
        >
          <summary aria-label={mobileOpen ? 'Close menu' : 'Open menu'}>
            <span className="nav-mobile-icon" aria-hidden>
              <span />
              <span />
              <span />
            </span>
            Menu
          </summary>
          <nav aria-label="Primary mobile">
            {source.map((item) => {
              if (!hasChildren(item)) {
                return (
                  <Link
                    key={`${item.label}:${item.href}`}
                    href={item.href}
                    onClick={closeMobile}
                  >
                    {item.label}
                  </Link>
                );
              }
              return (
                <details key={`${item.label}:${item.href}`} className="nav-mobile-group">
                  <summary>{item.label}</summary>
                  <nav>
                    <Link href={item.href} onClick={closeMobile}>
                      Overview
                    </Link>
                    {item.children!.map((child) => (
                      <Link
                        key={`${child.label}:${child.href}`}
                        href={child.href}
                        onClick={closeMobile}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </nav>
                </details>
              );
            })}
            <Link href="/donate" onClick={closeMobile}>
              Donate Now
            </Link>
          </nav>
        </details>

        <MagneticButton href="/donate" className="btn btn-donate btn-small btn-glow" strength={10}>
          Donate Now <HeartPulse />
        </MagneticButton>
      </div>

      {mobileOpen ? (
        <button
          type="button"
          className="nav-mobile-backdrop"
          aria-label="Close menu"
          onClick={closeMobile}
        />
      ) : null}

      {openItem ? (
        <button
          type="button"
          className="mega-backdrop"
          aria-label="Close submenu"
          onClick={() => setOpenKey(null)}
        />
      ) : null}

      <div
        id={panelId}
        className={`mega-panel ${openItem ? 'is-open' : ''}`}
        role="region"
        aria-label={openItem ? `${openItem.label} menu` : 'Submenu'}
        aria-hidden={!openItem}
        onMouseEnter={clearCloseTimer}
      >
        {openItem ? (
          <div className="container mega-panel-inner">
            <div className="mega-blurb">
              <div className="mega-blurb-top">
                <p className="mega-blurb-pill">Our Hope Foundation</p>
                <h3>{openItem.label}</h3>
                {openItem.description ? <p>{openItem.description}</p> : null}
              </div>
              <Link
                href={openItem.href}
                className="mega-blurb-cta"
                onClick={() => setOpenKey(null)}
              >
                View all {openItem.label.toLowerCase()} <span className="arrow" aria-hidden>→</span>
              </Link>
            </div>
            <div className="mega-links">
              {openItem.children!.map((child) => {
                const meta = iconForLink(child.href, child.label);
                return (
                  <Link
                    key={`${child.label}:${child.href}`}
                    href={child.href}
                    className={`mega-link-card tone-${meta.tone}`}
                    onClick={() => setOpenKey(null)}
                  >
                    <span className={`mega-link-icon tone-${meta.tone}`} aria-hidden>
                      <MegaGlyph kind={meta.kind} />
                    </span>
                    <span className="mega-link-copy">
                      <strong>{child.label}</strong>
                      <small>{child.description || meta.hint}</small>
                    </span>
                    <span className="mega-link-arrow" aria-hidden>→</span>
                  </Link>
                );
              })}
            </div>
            <div className="mega-panel-footer">
              <span className="mega-footer-note">Quick access across Our Hope Foundation</span>
              <div className="mega-footer-actions">
                <Link href="/search" className="mega-quick-pill" onClick={() => setOpenKey(null)}>
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" />
                  </svg>
                  Search site
                </Link>
                <Link href="/contact" className="mega-quick-pill" onClick={() => setOpenKey(null)}>
                  Contact Us
                </Link>
                <Link href="/donate" className="mega-quick-pill is-donate" onClick={() => setOpenKey(null)}>
                  Donate Now ♥
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
