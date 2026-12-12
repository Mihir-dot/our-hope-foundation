'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';
import { publicPathForPage } from '@/lib/routes';
import type { MenuItem } from '@/lib/types';

const locations = ['header', 'footer', 'legal'] as const;

const LOCATION_HELP: Record<(typeof locations)[number], { title: string; where: string }> = {
  header: {
    title: 'Header menu (top of every page)',
    where: 'Shown across the top navigation bar. Child links open in the dropdown menu under each parent. Donate Now always stays highlighted on the right.',
  },
  footer: {
    title: 'Footer links (bottom "Explore" column)',
    where: 'Shown in the middle column of the footer on every public page.',
  },
  legal: {
    title: 'Legal & policy links (bottom bar)',
    where: 'Shown along the bottom legal strip (Privacy, Terms, Accessibility, Donor Terms, Child Safety).',
  },
};

const STANDARD_LINKS = [
  { label: 'Home (/)', href: '/' },
  { label: 'Explore & Learn (/explore)', href: '/explore' },
  { label: 'Learning Pathways (/learn)', href: '/learn' },
  { label: 'Resources (/resources)', href: '/resources' },
  { label: 'Articles & Guides (/resources?type=article)', href: '/resources?type=article' },
  { label: 'Videos & Downloads (/resources?type=webinar-recording)', href: '/resources?type=webinar-recording' },
  { label: 'Stories (/stories)', href: '/stories' },
  { label: 'All Programs (/programs)', href: '/programs' },
  { label: 'Upcoming Events (/events?when=upcoming)', href: '/events?when=upcoming' },
  { label: 'Past Events (/events?when=past)', href: '/events?when=past' },
  { label: 'Get Involved (/get-involved)', href: '/get-involved' },
  { label: 'Volunteer (/get-involved/volunteer)', href: '/get-involved/volunteer' },
  { label: 'Partnerships (/get-involved/partnerships)', href: '/get-involved/partnerships' },
  { label: 'Support Our Foundation (/get-involved/support)', href: '/get-involved/support' },
  { label: 'Contact Us (/contact)', href: '/contact' },
  { label: 'About (/about)', href: '/about' },
  { label: 'Donate (/donate)', href: '/donate' },
  { label: 'Privacy (/privacy)', href: '/privacy' },
  { label: 'Terms (/terms)', href: '/terms' },
  { label: 'Accessibility (/accessibility)', href: '/accessibility' },
  { label: 'Donor Terms (/donor-terms)', href: '/donor-terms' },
  { label: 'Child Safety (/child-safety)', href: '/child-safety' },
];

type Menu = { location: string; items: MenuItem[] };
type PageRow = { title?: string; slug?: string };

function move<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export default function MenusPage() {
  const [menus, setMenus] = useState<Record<string, MenuItem[]>>({ header: [], footer: [], legal: [] });
  const [quickLinks, setQuickLinks] = useState(STANDARD_LINKS);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [savingLoc, setSavingLoc] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      clientFetch<Menu[]>('/admin/menus'),
      clientFetch<PageRow[]>('/admin/pages?limit=50').catch(() => ({ data: [] as PageRow[] })),
    ])
      .then(([menuRes, pageRes]) => {
        const next = { header: [], footer: [], legal: [] } as Record<string, MenuItem[]>;
        for (const menu of menuRes.data) next[menu.location] = menu.items || [];
        setMenus(next);
        const known = new Set(STANDARD_LINKS.map((item) => item.href));
        const extra = (pageRes.data || [])
          .filter((page) => page.slug && !known.has(publicPathForPage(page.slug)))
          .map((page) => ({
            label: `${page.title || page.slug} (${publicPathForPage(page.slug)})`,
            href: publicPathForPage(page.slug),
          }));
        setQuickLinks([...STANDARD_LINKS, ...extra]);
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, []);

  function update(location: string, items: MenuItem[]) {
    setMenus((current) => ({ ...current, [location]: items }));
  }

  async function save(location: string) {
    setError('');
    setMessage('');
    const list = menus[location] || [];
    for (const item of list) {
      if (!item.label?.trim() || !item.href?.trim()) {
        setError(`Every link in the ${location} menu needs both a label and a destination.`);
        return;
      }
      for (const child of item.children || []) {
        if (!child.label?.trim() || !child.href?.trim()) {
          setError(`Every child link under "${item.label}" needs both a label and a destination.`);
          return;
        }
      }
    }
    setSavingLoc(location);
    try {
      await clientFetch(`/admin/menus/${location}`, {
        method: 'PUT',
        body: JSON.stringify({ items: list }),
      });
      setMessage(`Saved ${location} menu! Changes are now live on the public website.`);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSavingLoc(null);
    }
  }

  if (loading) return <Spinner label="Loading menus" />;

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">Navigation</p>
          <h1>Menus</h1>
          <p className="admin-effect-banner">
            <strong>Where this shows:</strong> Controls the top header bar, dropdown sub-menus, footer links, and legal policy links across every page of the public website.
          </p>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="btn btn-secondary">
          View live website ↗
        </a>
      </header>

      <article className="admin-panel menu-preview">
        <p className="eyebrow">Live header preview</p>
        <div className="menu-preview-bar">
          <strong>Our Hope Foundation</strong>
          <div className="menu-preview-links">
            {(menus.header || [])
              .filter((item) => item.href !== '/donate')
              .map((item, idx) => (
                <span key={idx} className="menu-preview-item">
                  {item.label || 'Untitled'}
                  {(item.children || []).length ? ` (${item.children!.length})` : ''}
                </span>
              ))}
          </div>
          <span className="btn btn-donate btn-small">Donate Now</span>
        </div>
      </article>

      {message ? <p className="notice">{message}</p> : null}
      {error ? <p className="notice bad" role="alert">{error}</p> : null}

      {locations.map((location) => (
        <MenuEditor
          key={location}
          location={location}
          meta={LOCATION_HELP[location]}
          items={menus[location] || []}
          quickLinks={quickLinks}
          saving={savingLoc === location}
          onChange={(items) => update(location, items)}
          onSave={() => save(location)}
        />
      ))}
    </section>
  );
}

function MenuEditor({
  location,
  meta,
  items,
  quickLinks,
  saving,
  onChange,
  onSave,
}: {
  location: string;
  meta: { title: string; where: string };
  items: MenuItem[];
  quickLinks: { label: string; href: string }[];
  saving: boolean;
  onChange: (items: MenuItem[]) => void;
  onSave: () => void;
}) {
  function edit(index: number, patch: Partial<MenuItem>) {
    onChange(items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)));
  }

  function editChild(parentIndex: number, childIndex: number, patch: Partial<MenuItem>) {
    onChange(
      items.map((item, itemIndex) => {
        if (itemIndex !== parentIndex) return item;
        const children = [...(item.children || [])];
        children[childIndex] = { ...children[childIndex], ...patch };
        return { ...item, children };
      }),
    );
  }

  function moveChild(parentIndex: number, from: number, to: number) {
    onChange(
      items.map((item, itemIndex) =>
        itemIndex === parentIndex ? { ...item, children: move(item.children || [], from, to) } : item,
      ),
    );
  }

  function addChild(parentIndex: number) {
    onChange(
      items.map((item, itemIndex) =>
        itemIndex === parentIndex
          ? { ...item, children: [...(item.children || []), { label: 'New sub-link', href: '/' }] }
          : item,
      ),
    );
  }

  function removeChild(parentIndex: number, childIndex: number) {
    onChange(
      items.map((item, itemIndex) =>
        itemIndex === parentIndex
          ? { ...item, children: (item.children || []).filter((_, index) => index !== childIndex) }
          : item,
      ),
    );
  }

  return (
    <section className="admin-panel">
      <h2 style={{ marginTop: 0 }}>{meta.title}</h2>
      <p className="admin-effect-banner">{meta.where}</p>
      {items.map((item, index) => (
        <div key={`${location}-${index}`} className="menu-item-card">
          <div className="form-grid two">
            <Field
              label="Button / link text"
              name={`${location}-label-${index}`}
              value={item.label}
              onChange={(event) => edit(index, { label: event.target.value })}
            />
            <Field
              label="Page address"
              name={`${location}-href-${index}`}
              value={item.href}
              onChange={(event) => edit(index, { href: event.target.value })}
            />
            <div className="field span-2">
              <label htmlFor={`${location}-pick-${index}`}>Or pick an existing page</label>
              <select
                id={`${location}-pick-${index}`}
                value=""
                onChange={(event) => {
                  if (event.target.value) edit(index, { href: event.target.value });
                }}
              >
                <option value="">Choose a page to fill the address…</option>
                {quickLinks.map((option) => (
                  <option key={option.href} value={option.href}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="cluster" style={{ marginTop: '0.55rem' }}>
            <button type="button" className="btn btn-ghost btn-small" disabled={index === 0} onClick={() => onChange(move(items, index, index - 1))}>
              ↑ Move up
            </button>
            <button type="button" className="btn btn-ghost btn-small" disabled={index === items.length - 1} onClick={() => onChange(move(items, index, index + 1))}>
              ↓ Move down
            </button>
            {location === 'header' ? (
              <button type="button" className="btn btn-secondary btn-small" onClick={() => addChild(index)}>
                + Add dropdown link
              </button>
            ) : null}
            <button type="button" className="btn btn-ghost btn-small" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>
              Remove
            </button>
          </div>
          {(item.children || []).length ? (
            <div className="menu-children">
              <p className="eyebrow">Dropdown sub-links under {item.label || 'this item'}</p>
              {(item.children || []).map((child, childIndex) => (
                <div key={`${location}-${index}-child-${childIndex}`} className="form-grid two menu-child-row">
                  <Field
                    label="Sub-link label"
                    name={`${location}-child-label-${index}-${childIndex}`}
                    value={child.label}
                    onChange={(event) => editChild(index, childIndex, { label: event.target.value })}
                  />
                  <Field
                    label="Sub-link address"
                    name={`${location}-child-href-${index}-${childIndex}`}
                    value={child.href}
                    onChange={(event) => editChild(index, childIndex, { href: event.target.value })}
                  />
                  <div className="span-2 cluster">
                    <button type="button" className="btn btn-ghost btn-small" disabled={childIndex === 0} onClick={() => moveChild(index, childIndex, childIndex - 1)}>
                      ↑ Up
                    </button>
                    <button type="button" className="btn btn-ghost btn-small" disabled={childIndex === (item.children?.length || 0) - 1} onClick={() => moveChild(index, childIndex, childIndex + 1)}>
                      ↓ Down
                    </button>
                    <button type="button" className="btn btn-ghost btn-small" onClick={() => removeChild(index, childIndex)}>
                      Remove sub-link
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ))}
      <div className="cluster">
        <button type="button" className="btn btn-secondary btn-small" onClick={() => onChange([...items, { label: 'New link', href: '/', children: [] }])}>
          + Add link
        </button>
        <Button type="button" disabled={saving} onClick={onSave}>
          {saving ? 'Saving…' : `Save ${location} menu`}
        </Button>
      </div>
    </section>
  );
}
