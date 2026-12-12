'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';
import { publicPathForPage } from '@/lib/routes';
import type { MenuItem } from '@/lib/types';

const locations = ['header', 'footer', 'legal'] as const;
type Location = (typeof locations)[number];

const LOCATION_HELP: Record<Location, { title: string; where: string }> = {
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

type LinkCategory =
  | 'main'
  | 'explore'
  | 'programs'
  | 'events'
  | 'involved'
  | 'donate'
  | 'legal'
  | 'cms'
  | 'external'
  | 'other';

const CATEGORY_LABELS: Record<LinkCategory, string> = {
  main: 'Main pages',
  explore: 'Explore & Learn',
  programs: 'Programs',
  events: 'Events',
  involved: 'Get Involved',
  donate: 'Donate',
  legal: 'Legal & policy',
  cms: 'Custom CMS pages',
  external: 'External website',
  other: 'Other / custom address',
};

const STRUCTURE_OPTIONS = [
  { value: '', label: 'All link types' },
  { value: 'dropdown', label: 'Has dropdown' },
  { value: 'simple', label: 'Simple link (no dropdown)' },
  { value: 'parent', label: 'Top-level only' },
] as const;

const STANDARD_LINKS: { label: string; href: string; category: LinkCategory }[] = [
  { label: 'Home (/)', href: '/', category: 'main' },
  { label: 'Explore & Learn (/explore)', href: '/explore', category: 'explore' },
  { label: 'Learning Pathways (/learn)', href: '/learn', category: 'explore' },
  { label: 'Resources (/resources)', href: '/resources', category: 'explore' },
  { label: 'Articles & Guides (/resources?type=article)', href: '/resources?type=article', category: 'explore' },
  {
    label: 'Videos & Downloads (/resources?type=webinar-recording)',
    href: '/resources?type=webinar-recording',
    category: 'explore',
  },
  { label: 'Stories (/stories)', href: '/stories', category: 'explore' },
  { label: 'All Programs (/programs)', href: '/programs', category: 'programs' },
  { label: 'Upcoming Events (/events?when=upcoming)', href: '/events?when=upcoming', category: 'events' },
  { label: 'Past Events (/events?when=past)', href: '/events?when=past', category: 'events' },
  { label: 'Get Involved (/get-involved)', href: '/get-involved', category: 'involved' },
  { label: 'Volunteer (/get-involved/volunteer)', href: '/get-involved/volunteer', category: 'involved' },
  { label: 'Partnerships (/get-involved/partnerships)', href: '/get-involved/partnerships', category: 'involved' },
  { label: 'Support Our Foundation (/get-involved/support)', href: '/get-involved/support', category: 'involved' },
  { label: 'Contact Us (/contact)', href: '/contact', category: 'main' },
  { label: 'About (/about)', href: '/about', category: 'main' },
  { label: 'Donate (/donate)', href: '/donate', category: 'donate' },
  { label: 'Privacy (/privacy)', href: '/privacy', category: 'legal' },
  { label: 'Terms (/terms)', href: '/terms', category: 'legal' },
  { label: 'Accessibility (/accessibility)', href: '/accessibility', category: 'legal' },
  { label: 'Donor Terms (/donor-terms)', href: '/donor-terms', category: 'legal' },
  { label: 'Child Safety (/child-safety)', href: '/child-safety', category: 'legal' },
];

type Menu = { location: string; items: MenuItem[] };
type PageRow = { title?: string; slug?: string };
type QuickLink = { label: string; href: string; category: LinkCategory };

function move<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

function categorizeHref(href: string, knownCms: Set<string>): LinkCategory {
  const value = (href || '').trim();
  if (!value) return 'other';
  if (/^https?:\/\//i.test(value) || value.startsWith('//')) return 'external';
  const path = value.split('?')[0] || '/';
  if (path === '/donate' || path.startsWith('/donate/')) return 'donate';
  if (['/privacy', '/terms', '/accessibility', '/donor-terms', '/child-safety'].includes(path)) return 'legal';
  if (path === '/programs' || path.startsWith('/programs/')) return 'programs';
  if (path === '/events' || path.startsWith('/events/')) return 'events';
  if (path === '/get-involved' || path.startsWith('/get-involved/')) return 'involved';
  if (
    path === '/explore' ||
    path === '/learn' ||
    path === '/stories' ||
    path.startsWith('/stories/') ||
    path === '/resources' ||
    path.startsWith('/resources/') ||
    path.startsWith('/learn/')
  ) {
    return 'explore';
  }
  if (['/', '/about', '/contact', '/search'].includes(path)) return 'main';
  if (knownCms.has(value) || knownCms.has(path)) return 'cms';
  return 'other';
}

function itemMatchesSearch(item: MenuItem, q: string): boolean {
  if (!q) return true;
  const hay = `${item.label || ''} ${item.href || ''} ${(item.children || [])
    .map((child) => `${child.label || ''} ${child.href || ''}`)
    .join(' ')}`.toLowerCase();
  return hay.includes(q);
}

function itemMatchesStructure(item: MenuItem, structure: string): boolean {
  if (!structure || structure === 'parent') return true;
  const hasChildren = (item.children || []).length > 0;
  if (structure === 'dropdown') return hasChildren;
  if (structure === 'simple') return !hasChildren;
  return true;
}

function itemMatchesCategory(item: MenuItem, category: string, knownCms: Set<string>): boolean {
  if (!category) return true;
  if (categorizeHref(item.href || '', knownCms) === category) return true;
  return (item.children || []).some((child) => categorizeHref(child.href || '', knownCms) === category);
}

export default function MenusPage() {
  const [menus, setMenus] = useState<Record<string, MenuItem[]>>({ header: [], footer: [], legal: [] });
  const [quickLinks, setQuickLinks] = useState<QuickLink[]>(STANDARD_LINKS);
  const [cmsHrefs, setCmsHrefs] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [savingLoc, setSavingLoc] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [menuType, setMenuType] = useState<'' | Location>('');
  const [structure, setStructure] = useState('');
  const [category, setCategory] = useState('');
  const [pickerCategory, setPickerCategory] = useState('');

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
        const cms = new Set<string>();
        const extra = (pageRes.data || [])
          .filter((page) => page.slug && !known.has(publicPathForPage(page.slug)))
          .map((page) => {
            const href = publicPathForPage(page.slug);
            cms.add(href);
            return {
              label: `${page.title || page.slug} (${href})`,
              href,
              category: 'cms' as LinkCategory,
            };
          });
        setCmsHrefs(cms);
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

  const q = search.trim().toLowerCase();
  const filtersActive = Boolean(search.trim() || menuType || structure || category);

  const visibleLocations = useMemo(
    () => (menuType ? locations.filter((loc) => loc === menuType) : [...locations]),
    [menuType],
  );

  const matchCounts = useMemo(() => {
    const counts: Record<string, { shown: number; total: number }> = {};
    for (const loc of locations) {
      const items = menus[loc] || [];
      const shown = items.filter(
        (item) =>
          itemMatchesSearch(item, q) &&
          itemMatchesStructure(item, structure) &&
          itemMatchesCategory(item, category, cmsHrefs),
      ).length;
      counts[loc] = { shown, total: items.length };
    }
    return counts;
  }, [menus, q, structure, category, cmsHrefs]);

  const filteredQuickLinks = useMemo(
    () => (pickerCategory ? quickLinks.filter((link) => link.category === pickerCategory) : quickLinks),
    [quickLinks, pickerCategory],
  );

  function resetFilters() {
    setSearch('');
    setMenuType('');
    setStructure('');
    setCategory('');
    setPickerCategory('');
  }

  if (loading) return <Spinner label="Loading menus" />;

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">Navigation</p>
          <h1>Menus</h1>
          <p className="admin-effect-banner">
            <strong>Where this shows:</strong> Controls the top header bar, dropdown sub-menus, footer links, and
            legal policy links across every page of the public website.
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

      <div className="admin-toolbar menu-filter-toolbar">
        <form
          className="admin-search"
          onSubmit={(event) => {
            event.preventDefault();
          }}
        >
          <Field
            label="Search links"
            name="menu-search"
            placeholder="Find by label or page address…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {filtersActive ? (
            <button className="btn btn-ghost" type="button" onClick={resetFilters}>
              Reset filters
            </button>
          ) : null}
        </form>

        <div className="field admin-filter">
          <label htmlFor="menu-type-filter">Menu type</label>
          <select
            id="menu-type-filter"
            value={menuType}
            onChange={(event) => setMenuType(event.target.value as '' | Location)}
          >
            <option value="">All menus</option>
            <option value="header">Header menu</option>
            <option value="footer">Footer links</option>
            <option value="legal">Legal &amp; policy</option>
          </select>
        </div>

        <div className="field admin-filter">
          <label htmlFor="menu-structure-filter">Link structure</label>
          <select
            id="menu-structure-filter"
            value={structure}
            onChange={(event) => setStructure(event.target.value)}
          >
            {STRUCTURE_OPTIONS.map((option) => (
              <option key={option.value || 'all'} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="field admin-filter">
          <label htmlFor="menu-category-filter">Destination type</label>
          <select
            id="menu-category-filter"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All destinations</option>
            {(Object.keys(CATEGORY_LABELS) as LinkCategory[]).map((key) => (
              <option key={key} value={key}>
                {CATEGORY_LABELS[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="field admin-filter">
          <label htmlFor="menu-picker-filter">Page picker filter</label>
          <select
            id="menu-picker-filter"
            value={pickerCategory}
            onChange={(event) => setPickerCategory(event.target.value)}
          >
            <option value="">All pages in picker</option>
            {(Object.keys(CATEGORY_LABELS) as LinkCategory[])
              .filter((key) => key !== 'other' && key !== 'external')
              .map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_LABELS[key]}
                </option>
              ))}
          </select>
        </div>
      </div>

      <div className="menu-filter-chips" role="tablist" aria-label="Jump to menu type">
        <button
          type="button"
          className={`menu-filter-chip${menuType === '' ? ' is-active' : ''}`}
          onClick={() => setMenuType('')}
        >
          All ({locations.reduce((sum, loc) => sum + (menus[loc]?.length || 0), 0)})
        </button>
        {locations.map((loc) => (
          <button
            key={loc}
            type="button"
            className={`menu-filter-chip${menuType === loc ? ' is-active' : ''}`}
            onClick={() => setMenuType(loc)}
          >
            {loc === 'header' ? 'Header' : loc === 'footer' ? 'Footer' : 'Legal'} (
            {matchCounts[loc]?.shown ?? 0}/{matchCounts[loc]?.total ?? 0})
          </button>
        ))}
      </div>

      {filtersActive ? (
        <p className="admin-effect-banner menu-filter-summary">
          Showing filtered links
          {menuType ? ` in ${menuType}` : ''}.
          {q ? ` Search: “${search.trim()}”.` : ''} Clear filters anytime with Reset.
        </p>
      ) : null}

      {message ? <p className="notice">{message}</p> : null}
      {error ? (
        <p className="notice bad" role="alert">
          {error}
        </p>
      ) : null}

      {visibleLocations.map((location) => {
        const items = menus[location] || [];
        const visibleIndexes = items
          .map((item, index) => ({ item, index }))
          .filter(
            ({ item }) =>
              itemMatchesSearch(item, q) &&
              itemMatchesStructure(item, structure) &&
              itemMatchesCategory(item, category, cmsHrefs),
          );

        return (
          <MenuEditor
            key={location}
            location={location}
            meta={LOCATION_HELP[location]}
            items={items}
            visibleIndexes={visibleIndexes.map((row) => row.index)}
            filtersActive={filtersActive}
            quickLinks={filteredQuickLinks}
            pickerCategory={pickerCategory}
            cmsHrefs={cmsHrefs}
            saving={savingLoc === location}
            onChange={(next) => update(location, next)}
            onSave={() => save(location)}
          />
        );
      })}
    </section>
  );
}

function MenuEditor({
  location,
  meta,
  items,
  visibleIndexes,
  filtersActive,
  quickLinks,
  pickerCategory,
  cmsHrefs,
  saving,
  onChange,
  onSave,
}: {
  location: Location;
  meta: { title: string; where: string };
  items: MenuItem[];
  visibleIndexes: number[];
  filtersActive: boolean;
  quickLinks: QuickLink[];
  pickerCategory: string;
  cmsHrefs: Set<string>;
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
    <section className="admin-panel" id={`menu-${location}`}>
      <div className="menu-section-head">
        <div>
          <h2 style={{ marginTop: 0 }}>{meta.title}</h2>
          <p className="admin-effect-banner">{meta.where}</p>
        </div>
        <span className="menu-count-pill">
          {filtersActive
            ? `${visibleIndexes.length} of ${items.length} links`
            : `${items.length} link${items.length === 1 ? '' : 's'}`}
        </span>
      </div>

      {visibleIndexes.length === 0 ? (
        <p className="notice">
          {items.length === 0
            ? 'No links in this menu yet. Add one below.'
            : 'No links match the current filters in this menu.'}
        </p>
      ) : null}

      {visibleIndexes.map((index) => {
        const item = items[index];
        const destination = categorizeHref(item.href || '', cmsHrefs);
        return (
          <div key={`${location}-${index}`} className="menu-item-card">
            <div className="menu-item-meta">
              <span className={`menu-type-badge menu-type-${destination}`}>{CATEGORY_LABELS[destination]}</span>
              {(item.children || []).length ? (
                <span className="menu-type-badge menu-type-dropdown">
                  Dropdown · {(item.children || []).length} sub-link
                  {(item.children || []).length === 1 ? '' : 's'}
                </span>
              ) : (
                <span className="menu-type-badge menu-type-simple">Simple link</span>
              )}
            </div>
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
                <label htmlFor={`${location}-pick-${index}`}>
                  Or pick an existing page
                  {pickerCategory ? ` (${CATEGORY_LABELS[pickerCategory as LinkCategory] || pickerCategory})` : ''}
                </label>
                <select
                  id={`${location}-pick-${index}`}
                  value=""
                  onChange={(event) => {
                    if (event.target.value) edit(index, { href: event.target.value });
                  }}
                >
                  <option value="">
                    {quickLinks.length
                      ? 'Choose a page to fill the address…'
                      : 'No pages in this picker filter — change Page picker filter'}
                  </option>
                  {quickLinks.map((option) => (
                    <option key={option.href} value={option.href}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="cluster" style={{ marginTop: '0.55rem' }}>
              <button
                type="button"
                className="btn btn-ghost btn-small"
                disabled={index === 0}
                onClick={() => onChange(move(items, index, index - 1))}
              >
                ↑ Move up
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-small"
                disabled={index === items.length - 1}
                onClick={() => onChange(move(items, index, index + 1))}
              >
                ↓ Move down
              </button>
              {location === 'header' ? (
                <button type="button" className="btn btn-secondary btn-small" onClick={() => addChild(index)}>
                  + Add dropdown link
                </button>
              ) : null}
              <button
                type="button"
                className="btn btn-ghost btn-small"
                onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
              >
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
                    <div className="field span-2">
                      <label htmlFor={`${location}-child-pick-${index}-${childIndex}`}>
                        Or pick a page for this sub-link
                      </label>
                      <select
                        id={`${location}-child-pick-${index}-${childIndex}`}
                        value=""
                        onChange={(event) => {
                          if (event.target.value) editChild(index, childIndex, { href: event.target.value });
                        }}
                      >
                        <option value="">
                          {quickLinks.length
                            ? 'Choose a page…'
                            : 'No pages in this picker filter — change Page picker filter'}
                        </option>
                        {quickLinks.map((option) => (
                          <option key={`child-${option.href}`} value={option.href}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="span-2 cluster">
                      <span className={`menu-type-badge menu-type-${categorizeHref(child.href || '', cmsHrefs)}`}>
                        {CATEGORY_LABELS[categorizeHref(child.href || '', cmsHrefs)]}
                      </span>
                      <button
                        type="button"
                        className="btn btn-ghost btn-small"
                        disabled={childIndex === 0}
                        onClick={() => moveChild(index, childIndex, childIndex - 1)}
                      >
                        ↑ Up
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-small"
                        disabled={childIndex === (item.children?.length || 0) - 1}
                        onClick={() => moveChild(index, childIndex, childIndex + 1)}
                      >
                        ↓ Down
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-small"
                        onClick={() => removeChild(index, childIndex)}
                      >
                        Remove sub-link
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
      <div className="cluster">
        <button
          type="button"
          className="btn btn-secondary btn-small"
          onClick={() => onChange([...items, { label: 'New link', href: '/', children: [] }])}
        >
          + Add link
        </button>
        <Button type="button" disabled={saving} onClick={onSave}>
          {saving ? 'Saving…' : `Save ${location} menu`}
        </Button>
      </div>
    </section>
  );
}
