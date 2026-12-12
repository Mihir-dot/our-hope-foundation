import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/Badge';
import { PageHero } from '@/components/site/PageHero';
import { Prose } from '@/components/site/Prose';
import { getProgram } from '@/lib/content';
import { labelize } from '@/lib/format';
import { cmsMediaUrl } from '@/lib/media';

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgram(slug);
  return {
    title: program?.seo?.title || program?.title || 'Program',
    description: program?.seo?.description || program?.summary,
  };
}

export default async function ProgramPage({ params }: Params) {
  const { slug } = await params;
  const program = await getProgram(slug);
  if (!program) notFound();
  const cover = cmsMediaUrl(program.coverId);

  return (
    <div className="page-main">
      <PageHero eyebrow={program.format ? labelize(program.format) : 'Program'} title={program.title} lede={program.summary} />
      <section className="section page-section">
        <div className="container page-layout-2">
          <div className="page-primary">
            {cover ? (
              <div className="detail-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt={program.title} />
              </div>
            ) : null}
            <Prose text={program.body} />
          </div>
          <aside className="info-card">
            <p className="eyebrow">Program details</p>
            {program.durationText ? <p><strong>Time</strong><br />{program.durationText}</p> : null}
            {program.audiences?.length ? (
              <div className="chips">{program.audiences.map((item) => <Badge key={item}>{labelize(item)}</Badge>)}</div>
            ) : null}
            {program.topics?.length ? (
              <div className="chips">{program.topics.map((item) => <Badge key={item} tone="info">{labelize(item)}</Badge>)}</div>
            ) : null}
            <p className="meta">Our Hope Foundation is not an NDIS provider. This program is family education.</p>
            <Link className="btn btn-secondary" href="/events">See related events</Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
