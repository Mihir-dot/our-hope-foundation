import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHero } from '@/components/site/PageHero';
import { Prose } from '@/components/site/Prose';
import { getStory } from '@/lib/content';
import { formatSydneyDate } from '@/lib/format';
import { cmsMediaUrl } from '@/lib/media';

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const story = await getStory(slug);
  return { title: story?.seo?.title || story?.title || 'Story', description: story?.seo?.description || story?.excerpt };
}

export default async function StoryPage({ params }: Params) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) notFound();
  const cover = cmsMediaUrl(story.coverId);

  return (
    <div className="page-main">
      <PageHero eyebrow="Story" title={story.title} lede={story.excerpt} />
      <section className="section page-section">
        <div className="container narrow">
          {cover ? (
            <div className="detail-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt={story.title} />
            </div>
          ) : null}
          <p className="meta">
            {story.authorName || 'A family'}
            {story.publishedAt ? ` · ${formatSydneyDate(story.publishedAt, false)}` : ''}
          </p>
          <Prose text={story.body} />
        </div>
      </section>
    </div>
  );
}
