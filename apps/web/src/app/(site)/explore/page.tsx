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
    title: 'Learning pathways',
    text: 'Curated reading paths for the stage your family is in.',
    href: '/learn',
  },
  {
    title: 'Resources',
    text: 'Tip sheets, articles, PDFs and webinar recordings.',
    href: '/resources',
  },
  {
    title: 'Stories',
    text: 'Family moments that are honest, useful and hopeful.',
    href: '/stories',
  },
  {
    title: 'Articles & guides',
    text: 'Longer reads from the resource library.',
    href: '/resources?type=article',
  },
  {
    title: 'Videos & downloads',
    text: 'Recordings and files you can use at home.',
    href: '/resources?type=webinar-recording',
  },
];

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
        <div className="container grid-cards">
          {categories.map((card) => (
            <article className="card" key={card.href}>
              <h2>{card.title}</h2>
              <p>{card.text}</p>
              <Link href={card.href} className="view-all">
                Open →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {pathways.items.length ? (
        <section className="section section-soft">
          <div className="container">
            <div className="admin-top">
              <div>
                <p className="eyebrow">Step by step</p>
                <h2>Learning pathways</h2>
              </div>
              <Button href="/learn" variant="secondary">All pathways</Button>
            </div>
            <div className="grid-cards">
              {pathways.items.map((pathway) => (
                <PathwayCard key={pathway.slug} pathway={pathway} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {resources.length ? (
        <section className="section">
          <div className="container">
            <div className="admin-top">
              <div>
                <p className="eyebrow">Library</p>
                <h2>Featured resources</h2>
              </div>
              <Button href="/resources" variant="secondary">All resources</Button>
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
            <div className="admin-top">
              <div>
                <p className="eyebrow">Community</p>
                <h2>Family stories</h2>
              </div>
              <Button href="/stories" variant="secondary">All stories</Button>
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
