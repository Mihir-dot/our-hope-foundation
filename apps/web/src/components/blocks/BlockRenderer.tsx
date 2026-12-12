import Image from 'next/image';
import Link from 'next/link';
import { brand } from '@ohf/shared';
import { FadeIn } from '@/components/blocks/FadeIn';
import { CountUp } from '@/components/motion/CountUp';
import { JourneyPath, Whisper } from '@/components/motion/JourneyPath';
import { HeartPulse } from '@/components/motion/MagneticButton';
import { Stagger, StaggerItem } from '@/components/motion/Reveal';
import { TextReveal } from '@/components/motion/TextReveal';
import { WaveDivider } from '@/components/motion/WaveDivider';
import { SubscribeForm } from '@/components/forms/SubscribeForm';
import { EventCard, FeaturedEventCard, ProgramCard, ResourceCard, StoryCard } from '@/components/site/Cards';
import { HeroSection } from '@/components/site/HeroSection';
import { Button } from '@/components/ui/Button';
import { getSettings, listEvents, listPrograms, listResources, listStories, listTeam } from '@/lib/content';
import { sanitizeHtml } from '@/lib/format';
import { cmsMediaUrl, siteMedia } from '@/lib/media';
import type { ContentBlock, EventItem, Program, Resource, SiteSettings, Story, TeamMember } from '@/lib/types';

function JourneyIcon({ name }: { name: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (name) {
    case 'school':
      return (
        <svg viewBox="0 0 24 24" aria-hidden {...common}>
          <path d="M3 10l9-6 9 6-9 6-9-6z" />
          <path d="M7 12.5V17c0 1 2.5 2.5 5 2.5s5-1.5 5-2.5v-4.5" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 24 24" aria-hidden {...common}>
          <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.6-7 10-7 10z" />
        </svg>
      );
    case 'signpost':
      return (
        <svg viewBox="0 0 24 24" aria-hidden {...common}>
          <path d="M12 3v18" />
          <path d="M5 8h10l2 2-2 2H5V8z" />
          <path d="M7 14h9l2 2-2 2H7v-4z" />
        </svg>
      );
    case 'users':
      return (
        <svg viewBox="0 0 24 24" aria-hidden {...common}>
          <circle cx="9" cy="8.5" r="3" />
          <circle cx="16.5" cy="9.5" r="2.3" />
          <path d="M3.5 19c1.2-3.2 3.5-4.8 6-4.8s4.8 1.6 6 4.8" />
          <path d="M15 19c.7-1.8 2-2.8 3.5-2.8 1.3 0 2.3.7 2.8 1.8" />
        </svg>
      );
    case 'calendar':
      return (
        <svg viewBox="0 0 24 24" aria-hidden {...common}>
          <rect x="3.5" y="5.5" width="17" height="15" rx="2.5" />
          <path d="M3.5 10h17M8 3.5v4M16 3.5v4" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 24 24" aria-hidden {...common}>
          <path d="M4.5 5.5h5.5a2.5 2.5 0 012.5 2.5v11a2 2 0 00-2-2H4.5V5.5z" />
          <path d="M19.5 5.5H14a2.5 2.5 0 00-2.5 2.5v11a2 2 0 012-2h6V5.5z" />
        </svg>
      );
    case 'compass':
    default:
      return (
        <svg viewBox="0 0 24 24" aria-hidden {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M14.5 9.5l-2.2 5.3-5.3 2.2 2.2-5.3 5.3-2.2z" />
        </svg>
      );
  }
}

function ImpactIcon({ index }: { index: number }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, width: 22, height: 22 };
  if (index % 4 === 1) {
    return <svg viewBox="0 0 24 24" aria-hidden {...common}><path d="M12 21s-7-4.4-7-10a4 4 0 017-2.5A4 4 0 0119 11c0 5.6-7 10-7 10z" /></svg>;
  }
  if (index % 4 === 2) {
    return <svg viewBox="0 0 24 24" aria-hidden {...common}><path d="M12 3l2.2 4.5L19 8.2l-3.5 3.4.8 4.9L12 14.3 7.7 16.5l.8-4.9L5 8.2l4.8-.7L12 3z" /></svg>;
  }
  if (index % 4 === 3) {
    return <svg viewBox="0 0 24 24" aria-hidden {...common}><path d="M3 17c2-4 5-6 9-6s7 2 9 6" /><circle cx="12" cy="8" r="3" /></svg>;
  }
  return <svg viewBox="0 0 24 24" aria-hidden {...common}><circle cx="9" cy="9" r="3" /><circle cx="16" cy="10" r="2.5" /><path d="M3 19c1.5-3 3.8-4.5 6.5-4.5S15 16 16.5 19" /><path d="M14 19c.8-1.6 2-2.5 3.8-2.5 1.4 0 2.5.6 3.2 1.8" /></svg>;
}

function records(value: unknown) {
  if (!Array.isArray(value)) return null;
  return value.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object');
}

function text(data: Record<string, unknown>, key: string, fallback = '') {
  const value = data[key];
  return typeof value === 'string' && value.trim() ? value : fallback;
}

function limitOf(data: Record<string, unknown>, fallback = 3) {
  const value = data.limit;
  return typeof value === 'number' && value > 0 ? value : fallback;
}

function cta(value: unknown): { label: string; href: string } | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as { label?: unknown; href?: unknown };
  if (typeof item.label === 'string' && typeof item.href === 'string') return { label: item.label, href: item.href };
  return null;
}

function Heading({
  eyebrow,
  title,
  text: copy,
  centered = false,
  light = false,
}: {
  eyebrow?: string;
  title?: string;
  text?: string;
  centered?: boolean;
  light?: boolean;
}) {
  if (!eyebrow && !title && !copy) return null;
  return (
    <div className={`section-heading${centered ? ' is-centered' : ''}${light ? ' is-light' : ''}`}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      {title ? <TextReveal as="h2">{title}</TextReveal> : null}
      {copy ? <p className="lede">{copy}</p> : null}
    </div>
  );
}

async function renderBlock(block: ContentBlock, settings: SiteSettings | null, compact = false) {
  const data = block.data ?? {};
  const sectionClass = compact ? 'section page-section' : 'section';

  switch (block.type) {
    case 'hero': {
      const primary = cta(data.primaryCta) ?? { label: 'Explore Our Work', href: '/explore' };
      const secondary = cta(data.secondaryCta) ?? { label: 'Donate Now', href: '/donate' };
      const imageId = text(data, 'imageId');
      const heroImage = cmsMediaUrl(imageId) || text(data, 'image', siteMedia.hero);
      return (
        <HeroSection
          eyebrow={text(data, 'eyebrow', brand.missionLine)}
          title={text(data, 'title', brand.heroHeadline)}
          text={text(
            data,
            'text',
            'Practical education, resources and connection for parents and carers of children with disability across Australia.',
          )}
          primary={primary}
          secondary={secondary}
          image={heroImage}
          imageAlt={text(data, 'imageAlt', 'Family learning together at home')}
        />
      );
    }
    case 'richText': {
      const html = text(data, 'html') || text(data, 'text');
      if (!html) return null;
      if (compact) {
        return <div className="prose prose-page" dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />;
      }
      return (
        <section className={sectionClass}>
          <div className="container prose prose-page" dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />
        </section>
      );
    }
    case 'journey': {
      const steps = records(data.steps) ?? [];
      const icons = ['compass', 'school', 'heart', 'signpost'];
      return (
        <>
          <section className="section-tight journey-wrap">
            <div className="container">
              <div className="journey-panel">
                <Whisper>You&apos;re not alone in this.</Whisper>
                <Heading title={text(data, 'title', 'Where you are in your journey')} text={text(data, 'text')} />
                <div className="journey-path-wrap">
                  <JourneyPath />
                  <Stagger className="journey">
                    {steps.map((step, index) => {
                      const href = text(step, 'href');
                      const icon = text(step, 'icon', icons[index % icons.length]);
                      const inner = (
                        <>
                          <div className="journey-icon">
                            <JourneyIcon name={icon} />
                          </div>
                          <h3>{text(step, 'title')}</h3>
                          <p>{text(step, 'text')}</p>
                        </>
                      );
                      return (
                        <StaggerItem key={text(step, 'title') || index}>
                          {href ? (
                            <Link href={href} className="journey-item">
                              {inner}
                            </Link>
                          ) : (
                            <article className="journey-item">{inner}</article>
                          )}
                        </StaggerItem>
                      );
                    })}
                  </Stagger>
                </div>
              </div>
            </div>
          </section>
          <WaveDivider />
        </>
      );
    }
    case 'cardGrid': {
      const cards = records(data.items) ?? records(data.cards) ?? [];
      const isInvolved = block.id === 'home-involved';
      const icons = isInvolved ? ['heart', 'users', 'compass'] : ['school', 'book', 'calendar'];
      return (
        <section className={`section${isInvolved ? ' section-cream' : ''}`}>
          <div className="container">
            <Heading eyebrow={text(data, 'eyebrow')} title={text(data, 'title')} text={text(data, 'text')} />
            <Stagger className="grid-cards editorial-card-grid">
              {cards.map((card, index) => {
                const href = text(card, 'href');
                const tone = index % 3 === 0 ? 'teal' : index % 3 === 1 ? 'sage' : 'coral';
                const iconName = text(card, 'icon', icons[index % icons.length]);
                const body = (
                  <>
                    <div className="editorial-card-head">
                      <span className={`icon-medallion tone-${tone}`} aria-hidden>
                        <JourneyIcon name={iconName} />
                      </span>
                      <span className="editorial-card-num" aria-hidden>
                        0{index + 1}
                      </span>
                    </div>
                    {text(card, 'eyebrow') ? <p className="eyebrow">{text(card, 'eyebrow')}</p> : null}
                    <h3>{text(card, 'title')}</h3>
                    <p>{text(card, 'text')}</p>
                    {href ? (
                      <span className="learn-more">
                        {isInvolved ? 'Learn how' : 'Explore'} <span className="arrow" aria-hidden>→</span>
                      </span>
                    ) : null}
                  </>
                );
                return (
                  <StaggerItem key={index}>
                    {href ? (
                      <Link href={href} className={`card card-link editorial-card accent-${tone}`}>
                        {body}
                      </Link>
                    ) : (
                      <article className={`card editorial-card accent-${tone}`}>{body}</article>
                    )}
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      );
    }
    case 'moduleGrid': {
      const modules = records(data.items) ?? records(data.modules) ?? [];
      return (
        <>
          <section className="section module-section">
            <div className="container">
              <Heading
                eyebrow={text(data, 'eyebrow', 'What we offer')}
                title={text(data, 'title', 'Support for every stage of family life')}
                text={text(
                  data,
                  'text',
                  'Explore programs, learning pathways, resources and ways to get involved.',
                )}
              />
              <Stagger className="module-grid">
                {modules.map((mod, index) => {
                  const href = text(mod, 'href', '#');
                  const links = records(mod.links) ?? [];
                  const icon = text(mod, 'icon', 'compass');
                  return (
                    <StaggerItem key={text(mod, 'title') || index}>
                      <article className="module-card" tabIndex={0}>
                        <Link href={href} className="module-card-top">
                          <div className="module-icon">
                            <JourneyIcon name={icon} />
                          </div>
                          <h3>{text(mod, 'title')}</h3>
                          <p className="module-summary">{text(mod, 'summary') || text(mod, 'text')}</p>
                          <span className="module-card-cta">Learn more →</span>
                        </Link>
                        {links.length ? (
                          <div className="module-links" aria-label={`${text(mod, 'title')} links`}>
                            {links.map((link, linkIndex) => (
                              <Link key={linkIndex} href={text(link, 'href', href)}>
                                {text(link, 'label')}
                              </Link>
                            ))}
                          </div>
                        ) : null}
                      </article>
                    </StaggerItem>
                  );
                })}
              </Stagger>
            </div>
          </section>
          <WaveDivider />
        </>
      );
    }
    case 'statRow': {
      const inline = records(data.stats) ?? records(data.items);
      const stats = inline ?? settings?.impactStats ?? [];
      if (!stats.length) return null;
      return (
        <section className="section section-cream">
          <div className="container">
            <Heading title={text(data, 'title', 'Our impact')} text={text(data, 'text')} />
            <Stagger className="stat-row">
              {stats.map((stat, index) => (
                <StaggerItem key={String(stat.label)}>
                  <article className="stat">
                    <div className="impact-icon" style={{ marginBottom: '0.75rem' }}>
                      <ImpactIcon index={index} />
                    </div>
                    <strong>
                      <CountUp value={String(stat.value)} />
                    </strong>
                    <h3>{String(stat.label)}</h3>
                    {stat.note ? <p className="meta">{String(stat.note)}</p> : null}
                  </article>
                </StaggerItem>
              ))}
            </Stagger>
            <p className="impact-whisper">Every number is a family.</p>
          </div>
        </section>
      );
    }
    case 'eventList': {
      const provided = records(data.items) as EventItem[] | null;
      const items = provided ?? (await listEvents({ limit: limitOf(data), when: 'upcoming' })).items;
      const stats = settings?.impactStats ?? [];
      const withImpact = data.withImpact === true && stats.length > 0;

      const eventsBlock = (
        <>
          <div className="section-head">
            <Heading eyebrow="Gather & learn" title={text(data, 'title', 'Upcoming Events')} />
            <Button href="/events" variant="secondary">
              View All Events →
            </Button>
          </div>
          {items.length ? (
            items.length <= 2 && !withImpact ? (
              <div className="event-spotlight-stack">
                {items.map((item, index) => (
                  <FeaturedEventCard key={item.slug} event={item} index={index} />
                ))}
              </div>
            ) : (
              <Stagger className="grid-cards">
                {items.map((item, index) => (
                  <StaggerItem key={item.slug}>
                    <EventCard event={item} index={index} />
                  </StaggerItem>
                ))}
              </Stagger>
            )
          ) : (
            <div className="card empty-inline">
              <p>New community session dates will be listed here as they are confirmed. Join the family letter below to hear first.</p>
            </div>
          )}
        </>
      );

      if (!withImpact) {
        return (
          <section className="section">
            <div className="container">{eventsBlock}</div>
          </section>
        );
      }

      return (
        <section className="section">
          <div className="container grid-2">
            <div>{eventsBlock}</div>
            <aside className="impact-panel">
              <p className="eyebrow">Our impact</p>
              <h2>Families growing in confidence</h2>
              <div className="impact-list">
                {stats.slice(0, 4).map((stat, index) => (
                  <div className="impact-row" key={String(stat.label)}>
                    <div className="impact-icon">
                      <ImpactIcon index={index} />
                    </div>
                    <div>
                      <strong>
                        <CountUp value={String(stat.value)} />
                      </strong>
                      <span>
                        {String(stat.label)}
                        {stat.note ? ` · ${String(stat.note)}` : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="impact-whisper" style={{ textAlign: 'left', marginTop: '1rem' }}>
                Every number is a family.
              </p>
            </aside>
          </div>
        </section>
      );
    }
    case 'programList': {
      const provided = records(data.items) as Program[] | null;
      let items = provided ?? (await listPrograms({ limit: limitOf(data), featured: data.featured === true ? 'true' : undefined })).items;
      if (!provided && data.featured === true && items.length === 0) {
        items = (await listPrograms({ limit: limitOf(data) })).items;
      }
      return (
        <section className="section section-soft">
          <div className="container">
            <div className="section-head">
              <Heading eyebrow="Practical learning" title={text(data, 'title', 'Our Programs')} text={text(data, 'text')} />
              <Button href="/programs" variant="secondary">View All Programs</Button>
            </div>
            {items.length ? (
              <Stagger className="grid-cards">
                {items.map((item, index) => (
                  <StaggerItem key={item.slug}>
                    <ProgramCard program={item} index={index} />
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <p className="meta">Published programs will appear here once approved and published by the Foundation.</p>
            )}
          </div>
        </section>
      );
    }
    case 'resourceList': {
      const provided = records(data.items) as Resource[] | null;
      const items = provided ?? (await listResources({ limit: limitOf(data) })).items;
      return (
        <section className="section">
          <div className="container">
            <div className="section-head">
              <Heading eyebrow="Library" title={text(data, 'title', 'From the library')} />
              <Button href="/resources" variant="secondary">All resources</Button>
            </div>
            <Stagger className="grid-cards">
              {items.map((item, index) => (
                <StaggerItem key={item.slug}>
                  <ResourceCard resource={item} index={index} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      );
    }
    case 'storyList': {
      const provided = records(data.items) as Story[] | null;
      const items = provided ?? (await listStories({ limit: limitOf(data) })).items;
      return (
        <section className="section section-cream">
          <div className="container">
            <div className="section-head">
              <Heading eyebrow="Community" title={text(data, 'title', 'Stories from families')} />
              <Button href="/stories" variant="secondary">All stories</Button>
            </div>
            <Stagger className="grid-cards">
              {items.map((item, index) => (
                <StaggerItem key={item.slug}>
                  <StoryCard story={item} index={index} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      );
    }
    case 'ctaBand': {
      const action = cta(data.cta) ?? { label: 'Donate Now', href: '/donate' };
      const isDonate = action.href.includes('donate');
      return (
        <section className="section">
          <div className="container">
            <div className="cta-band cta-band-split">
              <div className="cta-band-orbs" aria-hidden>
                <span className="cta-orb cta-orb-a" />
                <span className="cta-orb cta-orb-b" />
              </div>
              <div className="cta-band-copy">
                <p className="eyebrow cta-eyebrow">Support family education</p>
                <TextReveal as="h2">{text(data, 'title', 'Donate & Support')}</TextReveal>
                <p>{text(data, 'text', 'Gifts fund workshops, resources, and community events.')}</p>
                <div className="cluster" style={{ marginTop: '1.25rem' }}>
                  <Button
                    href={action.href}
                    variant={isDonate ? 'donate' : 'secondary'}
                    className="btn-glow"
                  >
                    {action.label} {isDonate ? <HeartPulse /> : <span aria-hidden>→</span>}
                  </Button>
                  <Button href="/get-involved" variant="secondary" className="btn-on-dark">
                    Other ways to help
                  </Button>
                </div>
              </div>
              <div className="cta-band-media" aria-hidden>
                <Image
                  src={siteMedia.donateScene}
                  alt=""
                  fill
                  quality={76}
                  sizes="(max-width: 900px) 100vw, 480px"
                  className="cta-band-img"
                />
              </div>
            </div>
          </div>
        </section>
      );
    }
    case 'faq': {
      const items = records(data.items) ?? [];
      return (
        <section className="section">
          <div className="container narrow faq">
            <Heading title={text(data, 'title', 'Questions families ask')} />
            {items.map((item, index) => (
              <details key={index}>
                <summary>{text(item, 'question') || text(item, 'q')}</summary>
                <p>{text(item, 'answer') || text(item, 'a')}</p>
              </details>
            ))}
          </div>
        </section>
      );
    }
    case 'logoCloud': {
      const logos = records(data.logos) ?? (Array.isArray(data.logos) ? data.logos.map((name) => ({ name })) : []);
      return (
        <section className="section">
          <div className="container">
            <Heading title={text(data, 'title', 'Alongside the community')} />
            <div className="logo-cloud">
              {logos.map((logo, index) => {
                const name = text(logo, 'name') || text(logo, 'label') || String(logo);
                const href = text(logo, 'href');
                return href ? (
                  <a key={index} className="logo-pill" href={href}>{name}</a>
                ) : (
                  <span key={index} className="logo-pill">{name}</span>
                );
              })}
            </div>
          </div>
        </section>
      );
    }
    case 'splitFeature': {
      const action = cta(data.cta);
      const isHomeWho = block.id === 'home-who';
      return (
        <section className={sectionClass}>
          <div className={`container ${isHomeWho ? 'who-split' : 'page-layout-2'}`}>
            <div className="who-copy">
              <Heading eyebrow={text(data, 'eyebrow')} title={text(data, 'title')} text={text(data, 'text')} />
              {isHomeWho ? (
                <div className="who-pillars">
                  <span>Parents &amp; carers</span>
                  <span>Siblings &amp; guardians</span>
                  <span>Community-led learning</span>
                </div>
              ) : null}
              {action ? (
                <div style={{ marginTop: '1.25rem' }}>
                  <Button href={action.href} variant={isHomeWho ? 'secondary' : 'primary'}>
                    {action.label} <span aria-hidden>→</span>
                  </Button>
                </div>
              ) : null}
            </div>
            {isHomeWho ? (
              <div className="who-visual">
                <div className="who-photo-frame">
                  <Image
                    src={siteMedia.heroAlt}
                    alt="Parents and children connecting in a warm community setting"
                    width={960}
                    height={720}
                    quality={78}
                    sizes="(max-width: 900px) 100vw, 520px"
                    className="who-photo"
                  />
                </div>
                <div className="who-caption-card">
                  <span className="icon-medallion tone-teal" aria-hidden>
                    <JourneyIcon name="heart" />
                  </span>
                  <div>
                    <p className="eyebrow" style={{ marginBottom: '0.2rem' }}>Our Hope</p>
                    <strong>Family education first</strong>
                    <p className="meta" style={{ margin: '0.2rem 0 0' }}>
                      Clear, practical and respectful learning for every family.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <aside className="info-card">
                <p className="eyebrow">Our Hope</p>
                <h3>Family education first</h3>
                <p>Programs, resources and events for parents, carers, siblings and guardians — clear, practical and respectful.</p>
              </aside>
            )}
          </div>
        </section>
      );
    }
    case 'trustRow': {
      const custom = records(data.items);
      const items = custom ?? [
        { title: 'Education for families', text: 'Programs are for parents, carers, siblings, and guardians. They are not therapy and not an NDIS plan.' },
        { title: settings?.ndisProvider ? 'NDIS provider' : 'Not an NDIS provider', text: 'When a family needs a registered provider, we help them know what to ask.' },
        { title: settings?.dgrEndorsed ? 'Tax-deductible gifts' : 'Gifts in Australian dollars', text: settings?.abn ? `ABN ${settings.abn}` : 'Receipts say what the gift was for, and that no GST was charged.' },
      ];
      return (
        <section className="section">
          <div className="container">
            <Heading title={text(data, 'title', 'A charity families can read clearly')} text={text(data, 'text')} />
            <div className="trust-row">
              {items.map((item, index) => (
                <article key={index} className="card">
                  <h3>{text(item, 'title')}</h3>
                  <p>{text(item, 'text')}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      );
    }
    case 'missionVision': {
      const mission = text(data, 'mission', 'Placeholder mission — the Foundation will approve the final wording.');
      const vision = text(data, 'vision', 'Placeholder vision — the Foundation will approve the final wording.');
      return (
        <section className="section section-soft">
          <div className="container">
            <Heading eyebrow="Our purpose" title={text(data, 'title', 'Our Mission & Vision')} text={text(data, 'text')} centered />
            <div className="mission-vision-grid">
              <article className="card mission-card mission-card-mission">
                <div className="mission-card-top">
                  <div className="value-icon value-icon-light" aria-hidden>
                    <JourneyIcon name="compass" />
                  </div>
                  <p className="eyebrow">Mission</p>
                </div>
                <h3>{text(data, 'missionTitle', 'Our mission')}</h3>
                <p>{mission}</p>
              </article>
              <article className="card mission-card mission-card-vision">
                <div className="mission-card-top">
                  <div className="value-icon value-icon-warm" aria-hidden>
                    <JourneyIcon name="heart" />
                  </div>
                  <p className="eyebrow">Vision</p>
                </div>
                <h3>{text(data, 'visionTitle', 'Our vision')}</h3>
                <p>{vision}</p>
              </article>
            </div>
          </div>
        </section>
      );
    }
    case 'valuesRow': {
      const items = records(data.items) ?? [
        { title: 'Respect', text: 'We speak plainly and listen to families.', icon: 'heart' },
        { title: 'Clarity', text: 'We explain learning without jargon.', icon: 'signpost' },
        { title: 'Community', text: 'We connect people so no family learns alone.', icon: 'school' },
      ];
      return (
        <section className="section section-cream">
          <div className="container">
            <Heading eyebrow="How we work" title={text(data, 'title', 'Our Values')} text={text(data, 'text')} centered />
            <Stagger className={`grid-cards values-grid${items.length === 2 ? ' is-two' : ''}`}>
              {items.map((item, index) => {
                const tone = index % 3 === 0 ? 'teal' : index % 3 === 1 ? 'sage' : 'coral';
                return (
                  <StaggerItem key={index}>
                    <article className={`card value-card accent-${tone}`}>
                      <div className={`icon-medallion tone-${tone}`} aria-hidden>
                        <JourneyIcon name={text(item, 'icon', index === 0 ? 'heart' : index === 1 ? 'signpost' : 'school')} />
                      </div>
                      <h3>{text(item, 'title')}</h3>
                      <p>{text(item, 'text')}</p>
                    </article>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      );
    }
    case 'teamList': {
      const provided = records(data.items) as TeamMember[] | null;
      const items = provided ?? (await listTeam({ limit: limitOf(data, 12) })).items;
      return (
        <section className="section section-team">
          <div className="container">
            <Heading eyebrow="People behind the work" title={text(data, 'title', 'Our Team')} text={text(data, 'text')} centered />
            {items.length ? (
              <Stagger className={`team-grid-adaptive count-${Math.min(items.length, 4)}`}>
                {items.map((member, index) => {
                  const photo = cmsMediaUrl(member.photoId);
                  const initials = member.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase() || '')
                    .join('');
                  return (
                    <StaggerItem key={member.slug || member.name}>
                      <article className="card team-card">
                        <div className="team-photo" aria-hidden={!photo}>
                          {photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={photo} alt={member.name} />
                          ) : (
                            <span className={`team-avatar tone-${index % 3}`}>{initials || 'OH'}</span>
                          )}
                        </div>
                        <div className="team-card-body">
                          <span className="team-role-pill">{member.position || 'Team'}</span>
                          <h3>
                            {member.slug ? (
                              <Link href={`/team/${member.slug}`}>{member.name}</Link>
                            ) : (
                              member.name
                            )}
                          </h3>
                          {member.bio ? (
                            <p>{member.bio.slice(0, 160)}{member.bio.length > 160 ? '…' : ''}</p>
                          ) : (
                            <p className="meta">Biography will appear when the Foundation supplies an approved profile.</p>
                          )}
                          {member.slug ? (
                            <Link href={`/team/${member.slug}`} className="learn-more">
                              View profile <span className="arrow" aria-hidden>→</span>
                            </Link>
                          ) : null}
                        </div>
                      </article>
                    </StaggerItem>
                  );
                })}
              </Stagger>
            ) : (
              <p className="meta" style={{ textAlign: 'center' }}>
                Team profiles will appear here once the Foundation publishes approved names and photographs.
              </p>
            )}
          </div>
        </section>
      );
    }
    case 'exploreLearn': {
      const items = records(data.items) ?? [
        { title: 'Learning pathways', text: 'Reading paths for the stage your family is in.', href: '/learn', icon: 'school' },
        { title: 'Resources', text: 'Tip sheets, articles and recordings you can use this week.', href: '/resources', icon: 'signpost' },
        { title: 'Stories', text: 'Honest family moments that help others feel less alone.', href: '/stories', icon: 'heart' },
      ];
      return (
        <section className="section section-dark">
          <div className="container">
            <div className="section-head">
              <Heading
                eyebrow="Library & stories"
                title={text(data, 'title', 'Explore & Learn')}
                text={text(data, 'text')}
                light
              />
              <Button href="/explore" variant="secondary" className="btn-on-dark">
                Explore &amp; Learn hub →
              </Button>
            </div>
            <Stagger className="grid-cards">
              {items.map((item, index) => {
                const href = text(item, 'href', '/explore');
                const tone = index % 3 === 0 ? 'teal' : index % 3 === 1 ? 'sage' : 'coral';
                return (
                  <StaggerItem key={index}>
                    <Link href={href} className={`card card-link explore-card accent-${tone}`}>
                      <div className={`icon-medallion tone-${tone}`} aria-hidden>
                        <JourneyIcon name={text(item, 'icon', index === 0 ? 'school' : index === 1 ? 'signpost' : 'heart')} />
                      </div>
                      <h3>{text(item, 'title')}</h3>
                      <p>{text(item, 'text')}</p>
                      <span className="learn-more">
                        Open <span className="arrow" aria-hidden>→</span>
                      </span>
                    </Link>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      );
    }
    case 'newsletterContact': {
      const email = text(data, 'email', settings?.email || brand.email);
      const phone = text(data, 'phone', settings?.phone || '');
      return (
        <section className="section section-soft">
          <div className="container newsletter-contact">
            <div className="newsletter-panel card">
              <div className="icon-medallion tone-coral" aria-hidden>
                <JourneyIcon name="book" />
              </div>
              <p className="eyebrow">Newsletter</p>
              <h2>{text(data, 'title', 'Letters for families')}</h2>
              <p>{text(data, 'text', 'Occasional notes about workshops, resources and events. No noise.')}</p>
              <SubscribeForm />
            </div>
            <aside className="contact-panel card">
              <div className="icon-medallion tone-teal" aria-hidden>
                <JourneyIcon name="users" />
              </div>
              <p className="eyebrow">Contact</p>
              <h2>{text(data, 'contactTitle', 'Talk with us')}</h2>
              <p>{text(data, 'contactText', 'Program questions, partnerships and media requests are welcome.')}</p>
              <p className="contact-line">
                <a href={`mailto:${email}`}>{email}</a>
              </p>
              {phone ? <p className="contact-line">{phone}</p> : null}
              <div className="cluster" style={{ marginTop: '1rem' }}>
                <Button href="/contact">Enquiry form →</Button>
                <Button href="/get-involved" variant="secondary">Get Involved</Button>
              </div>
            </aside>
          </div>
        </section>
      );
    }
    default:
      return null;
  }
}

export async function BlockRenderer({
  blocks,
  animate = false,
  compact = false,
}: {
  blocks: ContentBlock[];
  animate?: boolean;
  compact?: boolean;
}) {
  const needsSettings = blocks.some(
    (block) => block.type === 'statRow' || block.type === 'trustRow' || block.type === 'hero' || block.type === 'newsletterContact',
  );
  const settings = needsSettings ? await getSettings() : null;
  const nodes = await Promise.all(
    blocks.map(async (block) => {
      const content = await renderBlock(block, settings, compact);
      if (!content) return null;
      return animate ? (
        <div key={block.id} id={block.id}>
          <FadeIn>{content}</FadeIn>
        </div>
      ) : (
        <div key={block.id} id={block.id}>{content}</div>
      );
    }),
  );
  return compact ? <div className="page-blocks">{nodes}</div> : <>{nodes}</>;
}
