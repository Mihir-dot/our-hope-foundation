import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHero } from '@/components/site/PageHero';
import { getTeamMember } from '@/lib/content';
import { cmsMediaUrl } from '@/lib/media';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const member = await getTeamMember(slug);
  if (!member) return { title: 'Team' };
  return {
    title: member.seo?.title || member.name,
    description: member.seo?.description || member.bio?.slice(0, 160) || member.position,
  };
}

export default async function TeamProfilePage({ params }: Props) {
  const { slug } = await params;
  const member = await getTeamMember(slug);
  if (!member) notFound();
  const photo = cmsMediaUrl(member.photoId);
  const initials = member.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="page-main">
      <PageHero eyebrow="Our Team" title={member.name} lede={member.position} />
      <section className="section page-section">
        <div className="container page-layout-2">
          <div className="page-primary">
            {member.bio ? (
              <div className="prose">
                {member.bio.split(/\n+/).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            ) : (
              <p className="meta">A fuller biography will appear when the Foundation supplies approved wording.</p>
            )}
            <p style={{ marginTop: '1.5rem' }}>
              <Link href="/#home-team" className="view-all">← Back to Our Team</Link>
            </p>
          </div>
          <aside className="info-card">
            <div className="team-photo" aria-hidden={!photo}>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt={member.name} />
              ) : (
                <span className="team-avatar tone-0">{initials || 'OH'}</span>
              )}
            </div>
            {member.position ? <p><strong>{member.position}</strong></p> : null}
            <p className="meta">Our Hope Foundation</p>
          </aside>
        </div>
      </section>
    </div>
  );
}
