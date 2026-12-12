import type { Metadata } from 'next';
import Link from 'next/link';
import { PathwayCard, ResourceCard, StoryCard } from '@/components/site/Cards';
import { PageHero } from '@/components/site/PageHero';
import { Button } from '@/components/ui/Button';
import { listPathways, listResources, listStories } from '@/lib/content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Explore & Learn',
  description: 'Learning pathways, resources, stories, articles and downloads from Our Hope Foundation.',
};

const categories = [
  {
    eyebrow: 'Step by step',
    title: 'Learning pathways',
    text: 'Curated reading paths for the stage your family is in.',
    href: '/learn',
    tone: 'teal',
  },
  {
    eyebrow: 'Library',
    title: 'Resources',
    text: 'Tip sheets, articles, PDFs and webinar recordings.',
    href: '/resources',
    tone: 'sage',
  },
  {
    eyebrow: 'Community',
    title: 'Stories',
    text: 'Family moments that are honest, useful and hopeful.',
    href: '/stories',
    tone: 'coral',
  },
  {
    eyebrow: 'Deep dives',
    title: 'Articles & guides',
    text: 'Longer reads from the resource library.',
    href: '/resources?type=article',
    tone: 'teal',
  },
  {
    eyebrow: 'Watch & save',
    title: 'Videos & downloads',
    text: 'Recordings and files you can use at home.',
    href: '/resources?type=webinar-recording',
    tone: 'sage',
  },
] as const;

export default async function ExplorePage() {
  const [pathways, featuredResources, stories] = await Promise.all([
    listPathways({ limit: 3 }),
    listResources({ limit: 3, featured: 'true' }),
    listStories({ limit: 3 }),
  ]);
  const resources = featuredResources.items.length
    ? featuredResources.items
    : (await listResources({ limit: 3 })).items;

  return (
    <div className="page-main">
      <PageHero
        eyebrow="Explore & Learn"
        title="Learn at your own pace"
        lede="Learning pathways, practical resources, stories, articles and downloads in one place."
      />
      <section className="section page-section">
        <div className="container">
          <div className="grid-cards editorial-card-grid">
            {categories.map((card, index) => (
              <Link className={`card card-link editorial-card accent-${card.tone}`} key={card.href} href={card.href}>
                <div className="editorial-card-head">
                  <span className="eyebrow" style={{ margin: 0 }}>{card.eyebrow}</span>
                  <span className="editorial-card-num" aria-hidden>0{index + 1}</span>
                </div>
                <h2>{card.title}</h2>
                <p>{card.text}</p>
                <span className="learn-more">
                  Open <span className="arrow" aria-hidden>→</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {pathways.items.length ? (
        <section className="section section-cream">
          <div className="container">
            <div className="section-head">
              <div className="section-heading">
                <p className="eyebrow">Step by step</p>
                <h2>Learning pathways</h2>
              </div>
              <Button href="/learn" variant="secondary">All pathways →</Button>
            </div>
            <div className="grid-cards">
              {pathways.items.map((pathway, index) => (
                <PathwayCard key={pathway.slug} pathway={pathway} index={index} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {resources.length ? (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <div className="section-heading">
                <p className="eyebrow">Library</p>
                <h2>Featured resources</h2>
              </div>
              <Button href="/resources" variant="secondary">All resources →</Button>
            </div>
            <div className="grid-cards">
              {resources.map((resource, index) => (
                <ResourceCard key={resource.slug} resource={resource} index={index} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {stories.items.length ? (
        <section className="section section-soft">
          <div className="container">
            <div className="section-head">
              <div className="section-heading">
                <p className="eyebrow">Community</p>
                <h2>Family stories</h2>
              </div>
              <Button href="/stories" variant="secondary">All stories →</Button>
            </div>
            <div className="grid-cards">
              {stories.items.map((story, index) => (
                <StoryCard key={story.slug} story={story} index={index} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
