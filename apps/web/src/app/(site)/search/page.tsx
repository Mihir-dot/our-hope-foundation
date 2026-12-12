import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/site/PageHero';
import { first, searchContent } from '@/lib/content';
import { publicPathForPage } from '@/lib/routes';

export const metadata: Metadata = { title: 'Search', description: 'Search published programs, pathways, resources, stories, events and team profiles.' };

function Group<T extends { slug: string }>({
  title,
  items,
  labelFor,
  hrefFor,
  blurb,
}: {
  title: string;
  items?: T[];
  labelFor: (item: T) => string;
  hrefFor: (item: T) => string;
  blurb: (item: T) => string | undefined;
}) {
  if (!items?.length) return null;
  return (
    <section className="search-group">
      <h2>{title}</h2>
      <ul>
        {items.map((item) => (
          <li key={item.slug}>
            <Link href={hrefFor(item)}>{labelFor(item)}</Link>
            {blurb(item) ? <p>{blurb(item)}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = first((await searchParams).q)?.trim() || '';
  const results = q.length >= 2 ? await searchContent(q) : null;
  const empty =
    results &&
    !results.programs.length &&
    !results.resources.length &&
    !results.stories.length &&
    !results.events.length &&
    !(results.pathways?.length) &&
    !(results.team?.length) &&
    !(results.pages?.length);

  return (
    <div className="page-main">
      <PageHero eyebrow="Search" title="Find something useful" lede="Search published programs, pathways, resources, stories, events and pages." />
      <section className="section page-section">
        <div className="container narrow">
          <form className="search-panel" action="/search" method="get" role="search">
            <div className="field">
              <label htmlFor="q">Search</label>
              <input id="q" name="q" defaultValue={q} minLength={2} required />
            </div>
            <button className="btn btn-primary" type="submit">Search</button>
          </form>
          {q.length > 0 && q.length < 2 ? <p>Type at least two letters.</p> : null}
          {empty ? <p>Nothing matched “{q}”. Try a topic such as communication or NDIS.</p> : null}
          {results ? (
            <>
              <Group title="Programs" items={results.programs} labelFor={(item) => item.title} hrefFor={(item) => `/programs/${item.slug}`} blurb={(item) => item.summary} />
              <Group title="Learning pathways" items={results.pathways} labelFor={(item) => item.title} hrefFor={(item) => `/learn/${item.slug}`} blurb={(item) => item.summary} />
              <Group title="Resources" items={results.resources} labelFor={(item) => item.title} hrefFor={(item) => `/resources/${item.slug}`} blurb={(item) => item.summary} />
              <Group title="Stories" items={results.stories} labelFor={(item) => item.title} hrefFor={(item) => `/stories/${item.slug}`} blurb={(item) => item.excerpt} />
              <Group title="Events" items={results.events} labelFor={(item) => item.title} hrefFor={(item) => `/events/${item.slug}`} blurb={(item) => item.summary} />
              <Group title="Our Team" items={results.team} labelFor={(item) => item.name} hrefFor={(item) => `/team/${item.slug}`} blurb={(item) => item.position} />
              <Group title="Pages" items={results.pages} labelFor={(item) => item.title} hrefFor={(item) => publicPathForPage(item.slug)} blurb={(item) => item.seo?.description} />
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}
