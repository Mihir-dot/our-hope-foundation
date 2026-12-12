import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { brand } from '@ohf/shared';
import { BlockRenderer } from '@/components/blocks/BlockRenderer';
import { PageHero } from '@/components/site/PageHero';
import { getPage } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPage(slug);
  if (!page) return { title: 'Page not found' };
  return {
    title: page.seo?.title || page.title,
    description: page.seo?.description || brand.missionLine,
  };
}

export default async function DynamicCmsPage({ params }: Props) {
  const { slug } = await params;
  if (slug === 'home') notFound();
  const page = await getPage(slug);
  if (!page) notFound();

  return (
    <div className="page-main">
      <PageHero
        eyebrow="Our Hope Foundation"
        title={page.title}
        lede={page.seo?.description}
      />
      {page.blocks?.length ? (
        <div className="page-cms">
          <BlockRenderer blocks={page.blocks} />
        </div>
      ) : null}
    </div>
  );
}
