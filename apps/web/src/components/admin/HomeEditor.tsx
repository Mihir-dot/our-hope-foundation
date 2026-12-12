'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Spinner } from '@/components/ui/Spinner';
import { clientFetch, errorText } from '@/lib/api';
import { cmsMediaUrl } from '@/lib/media';
import { MediaField } from './MediaField';

type Card = { eyebrow: string; title: string; text: string; href: string; icon: string };
type Block = { id: string; type: string; data?: Record<string, unknown> };

type HomeFields = {
  seoTitle: string;
  seoDescription: string;
  heroEyebrow: string;
  heroTitle: string;
  heroText: string;
  heroImageId: string;
  heroImage: string;
  heroImageAlt: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  whoEyebrow: string;
  whoTitle: string;
  whoText: string;
  whoCtaLabel: string;
  whoCtaHref: string;
  missionHeading: string;
  missionTitle: string;
  mission: string;
  visionTitle: string;
  vision: string;
  whatEyebrow: string;
  whatTitle: string;
  whatText: string;
  what: Card[];
  valuesTitle: string;
  valuesText: string;
  values: Card[];
  teamTitle: string;
  teamText: string;
  exploreTitle: string;
  exploreText: string;
  explore: Card[];
  programsTitle: string;
  programsText: string;
  eventsTitle: string;
  involvedEyebrow: string;
  involvedTitle: string;
  involvedText: string;
  involved: Card[];
  donateTitle: string;
  donateText: string;
  donateLabel: string;
  donateHref: string;
  newsTitle: string;
  newsText: string;
  contactTitle: string;
  contactText: string;
};

const ICON_CYCLE = ['heart', 'signpost', 'school', 'compass'];

function text(data: Record<string, unknown> | undefined, key: string, fallback = '') {
  const value = data?.[key];
  return typeof value === 'string' ? value : fallback;
}

function cards(data: Record<string, unknown> | undefined, minCount: number, icons: string[] = []): Card[] {
  const raw = Array.isArray(data?.items) ? data.items : [];
  const count = Math.max(minCount, raw.length);
  return Array.from({ length: count }, (_, index) => {
    const item = raw[index] && typeof raw[index] === 'object' ? (raw[index] as Record<string, unknown>) : {};
    return {
      eyebrow: text(item, 'eyebrow'),
      title: text(item, 'title'),
      text: text(item, 'text'),
      href: text(item, 'href'),
      icon: text(item, 'icon', icons[index % icons.length] || ''),
    };
  });
}

function cta(data: Record<string, unknown> | undefined, key: string) {
  const value = data?.[key];
  if (!value || typeof value !== 'object') return { label: '', href: '' };
  const item = value as { label?: unknown; href?: unknown };
  return {
    label: typeof item.label === 'string' ? item.label : '',
    href: typeof item.href === 'string' ? item.href : '',
  };
}

function fromBlocks(blocks: Block[], seo?: { title?: string; description?: string }): HomeFields {
  const byId = Object.fromEntries(blocks.map((block) => [block.id, block.data || {}]));
  const hero = byId['home-hero'];
  const who = byId['home-who'];
  const mission = byId['home-mission-vision'];
  const what = byId['home-what-we-do'];
  const values = byId['home-values'];
  const team = byId['home-team'];
  const explore = byId['home-explore'];
  const programs = byId['home-programs'];
  const events = byId['home-events'];
  const involved = byId['home-involved'];
  const donate = byId['home-donate'];
  const news = byId['home-newsletter-contact'];
  const primary = cta(hero, 'primaryCta');
  const secondary = cta(hero, 'secondaryCta');
  const whoCta = cta(who, 'cta');
  const donateCta = cta(donate, 'cta');
  return {
    seoTitle: seo?.title || '',
    seoDescription: seo?.description || '',
    heroEyebrow: text(hero, 'eyebrow'),
    heroTitle: text(hero, 'title'),
    heroText: text(hero, 'text'),
    heroImageId: text(hero, 'imageId'),
    heroImage: text(hero, 'image', '/media/hero-family.jpg'),
    heroImageAlt: text(hero, 'imageAlt'),
    primaryLabel: primary.label,
    primaryHref: primary.href,
    secondaryLabel: secondary.label,
    secondaryHref: secondary.href,
    whoEyebrow: text(who, 'eyebrow', 'Who We Are'),
    whoTitle: text(who, 'title'),
    whoText: text(who, 'text'),
    whoCtaLabel: whoCta.label,
    whoCtaHref: whoCta.href,
    missionHeading: text(mission, 'title', 'Our Mission & Vision'),
    missionTitle: text(mission, 'missionTitle', 'Mission'),
    mission: text(mission, 'mission'),
    visionTitle: text(mission, 'visionTitle', 'Vision'),
    vision: text(mission, 'vision'),
    whatEyebrow: text(what, 'eyebrow', 'What We Do'),
    whatTitle: text(what, 'title'),
    whatText: text(what, 'text'),
    what: cards(what, 3),
    valuesTitle: text(values, 'title', 'Our Values'),
    valuesText: text(values, 'text'),
    values: cards(values, 3, ICON_CYCLE),
    teamTitle: text(team, 'title', 'Our Team'),
    teamText: text(team, 'text'),
    exploreTitle: text(explore, 'title', 'Explore & Learn'),
    exploreText: text(explore, 'text'),
    explore: cards(explore, 3, ['school', 'signpost', 'heart']),
    programsTitle: text(programs, 'title', 'Our Programs'),
    programsText: text(programs, 'text'),
    eventsTitle: text(events, 'title', 'Upcoming Events'),
    involvedEyebrow: text(involved, 'eyebrow', 'Get Involved'),
    involvedTitle: text(involved, 'title'),
    involvedText: text(involved, 'text'),
    involved: cards(involved, 3),
    donateTitle: text(donate, 'title', 'Donate & Support'),
    donateText: text(donate, 'text'),
    donateLabel: donateCta.label || 'Donate Now',
    donateHref: donateCta.href || '/donate',
    newsTitle: text(news, 'title', 'Letters for families'),
    newsText: text(news, 'text'),
    contactTitle: text(news, 'contactTitle', 'Talk with us'),
    contactText: text(news, 'contactText'),
  };
}

function toBlocks(fields: HomeFields): Block[] {
  const item = (card: Card) => ({
    ...(card.eyebrow ? { eyebrow: card.eyebrow } : {}),
    title: card.title,
    text: card.text,
    ...(card.href ? { href: card.href } : {}),
    ...(card.icon ? { icon: card.icon } : {}),
  });
  return [
    {
      id: 'home-hero',
      type: 'hero',
      data: {
        eyebrow: fields.heroEyebrow,
        title: fields.heroTitle,
        text: fields.heroText,
        ...(fields.heroImageId ? { imageId: fields.heroImageId } : {}),
        image: fields.heroImageId ? cmsMediaUrl(fields.heroImageId) || fields.heroImage : fields.heroImage,
        imageAlt: fields.heroImageAlt,
        primaryCta: { label: fields.primaryLabel, href: fields.primaryHref },
        secondaryCta: { label: fields.secondaryLabel, href: fields.secondaryHref },
      },
    },
    {
      id: 'home-who',
      type: 'splitFeature',
      data: {
        eyebrow: fields.whoEyebrow,
        title: fields.whoTitle,
        text: fields.whoText,
        cta: { label: fields.whoCtaLabel, href: fields.whoCtaHref },
      },
    },
    {
      id: 'home-mission-vision',
      type: 'missionVision',
      data: {
        title: fields.missionHeading,
        missionTitle: fields.missionTitle,
        mission: fields.mission,
        visionTitle: fields.visionTitle,
        vision: fields.vision,
      },
    },
    {
      id: 'home-what-we-do',
      type: 'cardGrid',
      data: {
        eyebrow: fields.whatEyebrow,
        title: fields.whatTitle,
        text: fields.whatText,
        items: fields.what.map(item),
      },
    },
    {
      id: 'home-values',
      type: 'valuesRow',
      data: {
        title: fields.valuesTitle,
        text: fields.valuesText,
        items: fields.values.map(item),
      },
    },
    {
      id: 'home-team',
      type: 'teamList',
      data: { title: fields.teamTitle, text: fields.teamText, limit: 8 },
    },
    {
      id: 'home-explore',
      type: 'exploreLearn',
      data: {
        title: fields.exploreTitle,
        text: fields.exploreText,
        items: fields.explore.map(item),
      },
    },
    {
      id: 'home-programs',
      type: 'programList',
      data: { title: fields.programsTitle, text: fields.programsText, limit: 3, featured: true },
    },
    {
      id: 'home-events',
      type: 'eventList',
      data: { title: fields.eventsTitle, limit: 3 },
    },
    {
      id: 'home-involved',
      type: 'cardGrid',
      data: {
        eyebrow: fields.involvedEyebrow,
        title: fields.involvedTitle,
        text: fields.involvedText,
        items: fields.involved.map(item),
      },
    },
    {
      id: 'home-donate',
      type: 'ctaBand',
      data: {
        title: fields.donateTitle,
        text: fields.donateText,
        cta: { label: fields.donateLabel, href: fields.donateHref },
      },
    },
    {
      id: 'home-newsletter-contact',
      type: 'newsletterContact',
      data: {
        title: fields.newsTitle,
        text: fields.newsText,
        contactTitle: fields.contactTitle,
        contactText: fields.contactText,
      },
    },
  ];
}

const JUMP_SECTIONS = [
  ['sec-01', '01 Hero'],
  ['sec-02', '02 Who We Are'],
  ['sec-03', '03 Mission & Vision'],
  ['sec-04', '04 What We Do'],
  ['sec-05', '05 Values'],
  ['sec-06', '06 Our Team'],
  ['sec-07', '07 Explore & Learn'],
  ['sec-08', '08 Programs'],
  ['sec-09', '09 Events'],
  ['sec-10', '10 Get Involved'],
  ['sec-11', '11 Donate'],
  ['sec-12', '12 Newsletter'],
] as const;

function Section({
  id,
  step,
  title,
  effect,
  children,
}: {
  id: string;
  step: string;
  title: string;
  effect: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="admin-panel home-section">
      <p className="eyebrow">Homepage section {step}</p>
      <h2>{title}</h2>
      <p className="admin-effect-banner">{effect}</p>
      <div className="form-grid two">{children}</div>
    </section>
  );
}

function setCard(list: Card[], index: number, patch: Partial<Card>) {
  return list.map((card, cardIndex) => (cardIndex === index ? { ...card, ...patch } : card));
}

export function HomeEditor({ id }: { id: string }) {
  const [fields, setFields] = useState<HomeFields | null>(null);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancel = false;
    clientFetch<{ blocks?: Block[]; seo?: { title?: string; description?: string } }>(`/admin/pages/${id}`)
      .then((result) => {
        if (!cancel) setFields(fromBlocks(result.data.blocks || [], result.data.seo));
      })
      .catch((err) => {
        if (!cancel) setError(errorText(err));
      });
    return () => {
      cancel = true;
    };
  }, [id]);

  function patch(partial: Partial<HomeFields>) {
    setFields((current) => (current ? { ...current, ...partial } : current));
  }

  async function save(event?: React.FormEvent) {
    event?.preventDefault();
    if (!fields) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await clientFetch(`/admin/pages/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: 'Home',
          slug: 'home',
          status: 'published',
          seo: { title: fields.seoTitle, description: fields.seoDescription },
          blocks: toBlocks(fields),
        }),
      });
      await clientFetch(`/admin/pages/${id}/publish`, { method: 'POST' });
      setMessage('Saved! Your updates are now live on the public homepage.');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  if (error && !fields) {
    return <p className="notice bad" role="alert">{error}</p>;
  }
  if (!fields) return <Spinner label="Loading the homepage" />;

  const heroSrc = cmsMediaUrl(fields.heroImageId) || fields.heroImage || '/media/hero-family.jpg';

  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">
            <Link href="/admin/pages">← Back to Pages</Link>
          </p>
          <h1>Homepage</h1>
          <p className="admin-effect-banner">
            <strong>Exact Design Brief order (01–12):</strong> Every box below updates the matching section on the public homepage. Team profiles, Programs, and Events pull automatically from their own screens.
          </p>
        </div>
        <div className="cluster admin-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setPreview((value) => !value)}>
            {preview ? 'Back to editing' : 'Live preview'}
          </button>
          <a href="/" target="_blank" rel="noreferrer" className="btn btn-secondary">
            View live homepage ↗
          </a>
          <Button type="button" disabled={saving} onClick={() => save()}>
            {saving ? 'Saving…' : 'Save & show on website'}
          </Button>
        </div>
      </header>

      {message ? <p className="notice">{message}</p> : null}
      {error ? <p className="field-error" role="alert">{error}</p> : null}

      {preview ? (
        <div className="admin-panel home-preview">
          <p className="eyebrow">Live preview — before saving</p>
          <div className="home-preview-hero">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroSrc} alt={fields.heroImageAlt || 'Hero'} />
            <div className="home-preview-hero-copy">
              <p className="eyebrow">{fields.heroEyebrow}</p>
              <h2>{fields.heroTitle}</h2>
              <p>{fields.heroText}</p>
              <div className="cluster">
                <span className="btn btn-primary btn-small">{fields.primaryLabel || 'Explore Our Work'} →</span>
                <span className="btn btn-secondary btn-small">{fields.secondaryLabel || 'Donate Now'} →</span>
              </div>
            </div>
          </div>
          <div className="home-preview-row">
            <p className="eyebrow">02 {fields.whoEyebrow}</p>
            <h3>{fields.whoTitle}</h3>
            <p>{fields.whoText}</p>
          </div>
          <div className="home-preview-row">
            <p className="eyebrow">03 {fields.missionHeading}</p>
            <div className="mission-vision-grid">
              <div className="card mission-card mission-card-mission">
                <strong>{fields.missionTitle}</strong>
                <p>{fields.mission}</p>
              </div>
              <div className="card mission-card mission-card-vision">
                <strong>{fields.visionTitle}</strong>
                <p>{fields.vision}</p>
              </div>
            </div>
          </div>
          <div className="home-preview-row">
            <p className="eyebrow">04 {fields.whatEyebrow} — {fields.whatTitle}</p>
            <div className="grid-cards">
              {fields.what.map((card, i) => (
                <div key={i} className="card">
                  <strong>{card.title || `Card ${i + 1}`}</strong>
                  <p>{card.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="home-preview-row">
            <p className="eyebrow">05 {fields.valuesTitle}</p>
            <div className="grid-cards">
              {fields.values.map((card, i) => (
                <div key={i} className="card">
                  <strong>{card.title || `Value ${i + 1}`}</strong>
                  <p>{card.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="home-preview-row">
            <p className="eyebrow">06 {fields.teamTitle} · 08 {fields.programsTitle} · 09 {fields.eventsTitle}</p>
            <p className="meta">Live published Team members, Featured Programs, and Upcoming Events fill these sections automatically on the public site.</p>
          </div>
          <div className="home-preview-row">
            <p className="eyebrow">11 {fields.donateTitle}</p>
            <p>{fields.donateText} <strong>[{fields.donateLabel}]</strong></p>
          </div>
          <div className="home-preview-row">
            <p className="eyebrow">12 {fields.newsTitle} &amp; {fields.contactTitle}</p>
            <p>{fields.newsText} · {fields.contactText}</p>
          </div>
        </div>
      ) : (
        <>
          <nav className="home-jumpbar" aria-label="Homepage sections">
            {JUMP_SECTIONS.map(([anchor, label]) => (
              <a key={anchor} href={`#${anchor}`} className="home-jump-pill">
                {label}
              </a>
            ))}
          </nav>

          <form onSubmit={save} className="home-editor">
            <Section id="sec-01" step="01" title="Hero banner" effect="The very top of the homepage: main headline, supporting sentence, photo, and two call-to-action buttons.">
              <Field label="Small line above the headline" name="heroEyebrow" value={fields.heroEyebrow} onChange={(event) => patch({ heroEyebrow: event.target.value })} className="span-2" />
              <Field label="Main headline" name="heroTitle" value={fields.heroTitle} onChange={(event) => patch({ heroTitle: event.target.value })} className="span-2" required />
              <Field label="Supporting sentence" name="heroText" as="textarea" rows={3} value={fields.heroText} onChange={(event) => patch({ heroText: event.target.value })} className="span-2" />
              <div className="span-2">
                <MediaField
                  label="Hero banner photograph"
                  name="heroImageId"
                  value={fields.heroImageId}
                  fallbackPreview={fields.heroImage || '/media/hero-family.jpg'}
                  hint="Choose an approved community photo from Media, or upload one right here. Leave empty to use the default photo."
                  onChange={(mediaId, item) =>
                    patch({
                      heroImageId: mediaId,
                      heroImage: mediaId ? cmsMediaUrl(mediaId) || '/media/hero-family.jpg' : '/media/hero-family.jpg',
                      ...(item?.alt ? { heroImageAlt: item.alt } : {}),
                    })
                  }
                />
              </div>
              <Field label="Photo description (alt text)" name="heroImageAlt" value={fields.heroImageAlt} onChange={(event) => patch({ heroImageAlt: event.target.value })} className="span-2" hint="Briefly describe what the photo shows, for visitors using screen readers." />
              <Field label="First button label" name="primaryLabel" value={fields.primaryLabel} onChange={(event) => patch({ primaryLabel: event.target.value })} />
              <Field label="First button link" name="primaryHref" value={fields.primaryHref} onChange={(event) => patch({ primaryHref: event.target.value })} />
              <Field label="Second button label" name="secondaryLabel" value={fields.secondaryLabel} onChange={(event) => patch({ secondaryLabel: event.target.value })} />
              <Field label="Second button link" name="secondaryHref" value={fields.secondaryHref} onChange={(event) => patch({ secondaryHref: event.target.value })} />
            </Section>

            <Section id="sec-02" step="02" title="Who We Are" effect="Short introduction directly under the hero banner. Optional link to the full About page.">
              <Field label="Section label" name="whoEyebrow" value={fields.whoEyebrow} onChange={(event) => patch({ whoEyebrow: event.target.value })} />
              <Field label="Heading" name="whoTitle" value={fields.whoTitle} onChange={(event) => patch({ whoTitle: event.target.value })} />
              <Field label="Introduction" name="whoText" as="textarea" rows={4} value={fields.whoText} onChange={(event) => patch({ whoText: event.target.value })} className="span-2" />
              <Field label="Link label" name="whoCtaLabel" value={fields.whoCtaLabel} onChange={(event) => patch({ whoCtaLabel: event.target.value })} />
              <Field label="Link address" name="whoCtaHref" value={fields.whoCtaHref} onChange={(event) => patch({ whoCtaHref: event.target.value })} />
            </Section>

            <Section id="sec-03" step="03" title="Our Mission & Vision" effect="Two visually distinct cards side by side: one for Mission and one for Vision.">
              <Field label="Section heading" name="missionHeading" value={fields.missionHeading} onChange={(event) => patch({ missionHeading: event.target.value })} className="span-2" />
              <Field label="Mission card heading" name="missionTitle" value={fields.missionTitle} onChange={(event) => patch({ missionTitle: event.target.value })} />
              <Field label="Vision card heading" name="visionTitle" value={fields.visionTitle} onChange={(event) => patch({ visionTitle: event.target.value })} />
              <Field label="Mission text" name="mission" as="textarea" rows={4} value={fields.mission} onChange={(event) => patch({ mission: event.target.value })} />
              <Field label="Vision text" name="vision" as="textarea" rows={4} value={fields.vision} onChange={(event) => patch({ vision: event.target.value })} />
            </Section>

            <Section id="sec-04" step="04" title="What We Do" effect="Overview cards linking visitors to Programs, Resources, and Events.">
              <Field label="Section label" name="whatEyebrow" value={fields.whatEyebrow} onChange={(event) => patch({ whatEyebrow: event.target.value })} />
              <Field label="Heading" name="whatTitle" value={fields.whatTitle} onChange={(event) => patch({ whatTitle: event.target.value })} />
              <Field label="Introduction" name="whatText" as="textarea" rows={3} value={fields.whatText} onChange={(event) => patch({ whatText: event.target.value })} className="span-2" />
              {fields.what.map((card, index) => (
                <div key={index} className="span-2 home-card-fields">
                  <div className="media-field-head">
                    <p className="eyebrow">Card {index + 1}</p>
                    {fields.what.length > 1 ? (
                      <button
                        type="button"
                        className="btn btn-ghost btn-small"
                        onClick={() => patch({ what: fields.what.filter((_, i) => i !== index) })}
                      >
                        Remove card
                      </button>
                    ) : null}
                  </div>
                  <div className="form-grid two">
                    <Field label="Small label" name={`what-eye-${index}`} value={card.eyebrow} onChange={(event) => patch({ what: setCard(fields.what, index, { eyebrow: event.target.value }) })} />
                    <Field label="Title" name={`what-title-${index}`} value={card.title} onChange={(event) => patch({ what: setCard(fields.what, index, { title: event.target.value }) })} />
                    <Field label="Description" name={`what-text-${index}`} value={card.text} onChange={(event) => patch({ what: setCard(fields.what, index, { text: event.target.value }) })} />
                    <Field label="Link address" name={`what-href-${index}`} value={card.href} onChange={(event) => patch({ what: setCard(fields.what, index, { href: event.target.value }) })} />
                  </div>
                </div>
              ))}
              {fields.what.length < 6 ? (
                <div className="span-2">
                  <button
                    type="button"
                    className="btn btn-secondary btn-small"
                    onClick={() => patch({ what: [...fields.what, { eyebrow: '', title: '', text: '', href: '/programs', icon: '' }] })}
                  >
                    + Add card
                  </button>
                </div>
              ) : null}
            </Section>

            <Section id="sec-05" step="05" title="Our Values" effect="Icon cards showing the Foundation's approved values. Add or remove values as needed.">
              <Field label="Heading" name="valuesTitle" value={fields.valuesTitle} onChange={(event) => patch({ valuesTitle: event.target.value })} />
              <Field label="Introduction" name="valuesText" value={fields.valuesText} onChange={(event) => patch({ valuesText: event.target.value })} />
              {fields.values.map((card, index) => (
                <div key={index} className="span-2 home-card-fields">
                  <div className="media-field-head">
                    <p className="eyebrow">Value {index + 1}</p>
                    {fields.values.length > 1 ? (
                      <button
                        type="button"
                        className="btn btn-ghost btn-small"
                        onClick={() => patch({ values: fields.values.filter((_, i) => i !== index) })}
                      >
                        Remove value
                      </button>
                    ) : null}
                  </div>
                  <div className="form-grid two">
                    <Field label="Value name" name={`value-title-${index}`} value={card.title} onChange={(event) => patch({ values: setCard(fields.values, index, { title: event.target.value }) })} />
                    <Field label="Short explanation" name={`value-text-${index}`} value={card.text} onChange={(event) => patch({ values: setCard(fields.values, index, { text: event.target.value }) })} />
                  </div>
                </div>
              ))}
              {fields.values.length < 6 ? (
                <div className="span-2">
                  <button
                    type="button"
                    className="btn btn-secondary btn-small"
                    onClick={() =>
                      patch({
                        values: [
                          ...fields.values,
                          { eyebrow: '', title: '', text: '', href: '', icon: ICON_CYCLE[fields.values.length % ICON_CYCLE.length] },
                        ],
                      })
                    }
                  >
                    + Add another value
                  </button>
                </div>
              ) : null}
            </Section>

            <Section id="sec-06" step="06" title="Our Team" effect="Dedicated homepage section between Our Values and Explore & Learn. Individual names, roles, biographies and photos are managed in Team.">
              <Field label="Heading" name="teamTitle" value={fields.teamTitle} onChange={(event) => patch({ teamTitle: event.target.value })} />
              <Field label="Introduction" name="teamText" as="textarea" rows={3} value={fields.teamText} onChange={(event) => patch({ teamText: event.target.value })} />
              <p className="span-2">
                <Link href="/admin/team" className="btn btn-secondary btn-small">Manage Team profiles →</Link>
              </p>
            </Section>

            <Section id="sec-07" step="07" title="Explore & Learn" effect="Three cards introducing Learning Pathways, Resources, and Stories.">
              <Field label="Heading" name="exploreTitle" value={fields.exploreTitle} onChange={(event) => patch({ exploreTitle: event.target.value })} />
              <Field label="Introduction" name="exploreText" value={fields.exploreText} onChange={(event) => patch({ exploreText: event.target.value })} />
              {fields.explore.map((card, index) => (
                <div key={index} className="span-2 home-card-fields">
                  <p className="eyebrow">Card {index + 1}</p>
                  <div className="form-grid two">
                    <Field label="Title" name={`explore-title-${index}`} value={card.title} onChange={(event) => patch({ explore: setCard(fields.explore, index, { title: event.target.value }) })} />
                    <Field label="Link address" name={`explore-href-${index}`} value={card.href} onChange={(event) => patch({ explore: setCard(fields.explore, index, { href: event.target.value }) })} />
                    <Field label="Description" name={`explore-text-${index}`} as="textarea" rows={2} value={card.text} onChange={(event) => patch({ explore: setCard(fields.explore, index, { text: event.target.value }) })} className="span-2" />
                  </div>
                </div>
              ))}
            </Section>

            <Section id="sec-08" step="08" title="Our Programs" effect="Automatically shows up to 3 published programs marked Featured on homepage (with View All Programs link).">
              <Field label="Heading" name="programsTitle" value={fields.programsTitle} onChange={(event) => patch({ programsTitle: event.target.value })} />
              <Field label="Introduction" name="programsText" value={fields.programsText} onChange={(event) => patch({ programsText: event.target.value })} />
              <p className="span-2"><Link href="/admin/programs" className="btn btn-secondary btn-small">Manage Programs →</Link></p>
            </Section>

            <Section id="sec-09" step="09" title="Upcoming Events" effect="Automatically shows the next 3 upcoming published events with Register links and View All Events.">
              <Field label="Heading" name="eventsTitle" value={fields.eventsTitle} onChange={(event) => patch({ eventsTitle: event.target.value })} className="span-2" />
              <p className="span-2"><Link href="/admin/events" className="btn btn-secondary btn-small">Manage Events →</Link></p>
            </Section>

            <Section id="sec-10" step="10" title="Get Involved" effect="Cards explaining how visitors can volunteer, partner with, or support the Foundation.">
              <Field label="Section label" name="involvedEyebrow" value={fields.involvedEyebrow} onChange={(event) => patch({ involvedEyebrow: event.target.value })} />
              <Field label="Heading" name="involvedTitle" value={fields.involvedTitle} onChange={(event) => patch({ involvedTitle: event.target.value })} />
              <Field label="Introduction" name="involvedText" as="textarea" rows={3} value={fields.involvedText} onChange={(event) => patch({ involvedText: event.target.value })} className="span-2" />
              {fields.involved.map((card, index) => (
                <div key={index} className="span-2 home-card-fields">
                  <div className="media-field-head">
                    <p className="eyebrow">Card {index + 1}</p>
                    {fields.involved.length > 1 ? (
                      <button
                        type="button"
                        className="btn btn-ghost btn-small"
                        onClick={() => patch({ involved: fields.involved.filter((_, i) => i !== index) })}
                      >
                        Remove card
                      </button>
                    ) : null}
                  </div>
                  <div className="form-grid two">
                    <Field label="Small label" name={`involved-eye-${index}`} value={card.eyebrow} onChange={(event) => patch({ involved: setCard(fields.involved, index, { eyebrow: event.target.value }) })} />
                    <Field label="Title" name={`involved-title-${index}`} value={card.title} onChange={(event) => patch({ involved: setCard(fields.involved, index, { title: event.target.value }) })} />
                    <Field label="Description" name={`involved-text-${index}`} value={card.text} onChange={(event) => patch({ involved: setCard(fields.involved, index, { text: event.target.value }) })} />
                    <Field label="Link address" name={`involved-href-${index}`} value={card.href} onChange={(event) => patch({ involved: setCard(fields.involved, index, { href: event.target.value }) })} />
                  </div>
                </div>
              ))}
            </Section>

            <Section id="sec-11" step="11" title="Donate & Support" effect="Highlighted donation banner with call-to-action button.">
              <Field label="Heading" name="donateTitle" value={fields.donateTitle} onChange={(event) => patch({ donateTitle: event.target.value })} />
              <Field label="Button label" name="donateLabel" value={fields.donateLabel} onChange={(event) => patch({ donateLabel: event.target.value })} />
              <Field label="Message" name="donateText" as="textarea" rows={3} value={fields.donateText} onChange={(event) => patch({ donateText: event.target.value })} className="span-2" />
              <Field label="Button link" name="donateHref" value={fields.donateHref} onChange={(event) => patch({ donateHref: event.target.value })} />
            </Section>

            <Section id="sec-12" step="12" title="Newsletter & Contact" effect="Live newsletter subscribe form and direct contact panel right above the footer. Contact email and phone come from Settings.">
              <Field label="Newsletter heading" name="newsTitle" value={fields.newsTitle} onChange={(event) => patch({ newsTitle: event.target.value })} />
              <Field label="Contact heading" name="contactTitle" value={fields.contactTitle} onChange={(event) => patch({ contactTitle: event.target.value })} />
              <Field label="Newsletter blurb" name="newsText" as="textarea" rows={3} value={fields.newsText} onChange={(event) => patch({ newsText: event.target.value })} />
              <Field label="Contact blurb" name="contactText" as="textarea" rows={3} value={fields.contactText} onChange={(event) => patch({ contactText: event.target.value })} />
            </Section>

            <section className="admin-panel home-section">
              <h2>Search engine preview (SEO)</h2>
              <p className="admin-effect-banner">Shown in Google search results and link previews when people share the website.</p>
              <div className="form-grid two">
                <Field label="Search title" name="seoTitle" value={fields.seoTitle} onChange={(event) => patch({ seoTitle: event.target.value })} className="span-2" />
                <Field label="Search description" name="seoDescription" as="textarea" rows={3} value={fields.seoDescription} onChange={(event) => patch({ seoDescription: event.target.value })} className="span-2" />
              </div>
            </section>

            {message ? <p className="notice">{message}</p> : null}
            {error ? <p className="field-error" role="alert">{error}</p> : null}
            <div className="admin-form-actions cluster">
              <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save & show on website'}</Button>
              <a href="/" target="_blank" rel="noreferrer" className="btn btn-secondary">View live homepage ↗</a>
            </div>
          </form>
        </>
      )}
    </section>
  );
}
