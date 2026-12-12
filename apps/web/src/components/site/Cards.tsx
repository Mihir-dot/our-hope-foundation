import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { eventImage, isCmsMediaUrl, programImage, resourceImage, storyImage } from '@/lib/media';
import { formatSydneyDate, labelize } from '@/lib/format';
import type { EventItem, Pathway, Program, Resource, Story } from '@/lib/types';

function eventDateChip(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const day = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', day: 'numeric' }).format(date);
  const month = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', month: 'short' }).format(date);
  return { day, month: month.toUpperCase() };
}

function MediaCover({ src, alt, chip }: { src: string; alt: string; chip?: { day: string; month: string } | null }) {
  return (
    <div className="card-media">
      <Image
        src={src}
        alt={alt}
        fill
        quality={74}
        unoptimized={isCmsMediaUrl(src)}
        sizes="(max-width: 640px) 100vw, (max-width: 980px) 50vw, 420px"
        className="card-media-img"
      />
      {chip ? (
        <div className="event-date-chip" aria-hidden>
          <strong>{chip.day}</strong>
          <span>{chip.month}</span>
        </div>
      ) : null}
    </div>
  );
}

export function ProgramCard({ program, index = 0 }: { program: Program; index?: number }) {
  return (
    <Card href={`/programs/${program.slug}`} className="card-premium">
      <MediaCover src={programImage(program.slug, index, program.coverId)} alt={program.title} />
      <div className="card-body">
        <div className="card-top">
          {program.topics?.[0] ? <Badge tone="good">{labelize(program.topics[0])}</Badge> : null}
          {program.format ? <Badge tone="info">{labelize(program.format)}</Badge> : null}
        </div>
        <h3>{program.title}</h3>
        {program.summary ? <p>{program.summary}</p> : null}
        <span className="learn-more">
          View Program <span className="arrow" aria-hidden>→</span>
        </span>
      </div>
    </Card>
  );
}

export function EventCard({ event, index = 0 }: { event: EventItem; index?: number }) {
  const upcoming = event.endAt ? new Date(event.endAt).getTime() > Date.now() : true;
  const location = [event.venueName, event.state].filter(Boolean).join(', ') || (event.format === 'online' ? 'Online across Australia' : '');
  const chip = eventDateChip(event.startAt);
  return (
    <Card href={`/events/${event.slug}`} className="card-premium">
      <MediaCover src={eventImage(event.slug, index, event.coverId)} alt={event.title} chip={chip} />
      <div className="card-body">
        <div className="card-top">
          {event.format ? <Badge tone="info">{labelize(event.format)}</Badge> : null}
          {location ? <span className="meta">{location}</span> : null}
        </div>
        <p className="meta">{formatSydneyDate(event.startAt)}</p>
        <h3>{event.title}</h3>
        {event.summary ? <p>{event.summary}</p> : null}
        <span className="learn-more">
          {upcoming ? 'Register' : 'View event'} <span className="arrow" aria-hidden>→</span>
        </span>
      </div>
    </Card>
  );
}

/** Spotlight horizontal layout when 1–2 upcoming events exist on the homepage. */
export function FeaturedEventCard({ event, index = 0 }: { event: EventItem; index?: number }) {
  const upcoming = event.endAt ? new Date(event.endAt).getTime() > Date.now() : true;
  const location = [event.venueName, event.state].filter(Boolean).join(', ') || (event.format === 'online' ? 'Online across Australia' : '');
  const chip = eventDateChip(event.startAt);
  const src = eventImage(event.slug, index, event.coverId);
  return (
    <article className="event-spotlight">
      <div className="event-spotlight-media">
        <Image
          src={src}
          alt={event.title}
          fill
          quality={78}
          unoptimized={isCmsMediaUrl(src)}
          sizes="(max-width: 900px) 100vw, 520px"
          className="card-media-img"
        />
        {chip ? (
          <div className="event-date-chip" aria-hidden>
            <strong>{chip.day}</strong>
            <span>{chip.month}</span>
          </div>
        ) : null}
      </div>
      <div className="event-spotlight-body">
        <div className="card-top">
          {event.format ? <Badge tone="info">{labelize(event.format)}</Badge> : null}
          {location ? <span className="meta">{location}</span> : null}
        </div>
        <p className="event-spotlight-date">{formatSydneyDate(event.startAt)} · Sydney time</p>
        <h3>
          <Link href={`/events/${event.slug}`}>{event.title}</Link>
        </h3>
        {event.summary ? <p className="lede">{event.summary}</p> : null}
        <div className="cluster" style={{ marginTop: '0.5rem' }}>
          <Link href={`/events/${event.slug}`} className="btn btn-primary">
            {upcoming ? 'Register →' : 'View event →'}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ResourceCard({ resource, index = 0 }: { resource: Resource; index?: number }) {
  const length = resource.minutes ? `${resource.minutes} min` : resource.pageCount ? `${resource.pageCount} pages` : '';
  return (
    <Card href={`/resources/${resource.slug}`} className="card-premium">
      <MediaCover src={resourceImage(resource.slug, index, resource.coverId)} alt={resource.title} />
      <div className="card-body">
        <div className="card-top">
          {resource.type ? <Badge>{labelize(resource.type)}</Badge> : null}
          {length ? <span className="meta">{length}</span> : null}
        </div>
        <h3>{resource.title}</h3>
        {resource.summary ? <p>{resource.summary}</p> : null}
        <span className="learn-more">
          Open resource <span className="arrow" aria-hidden>→</span>
        </span>
      </div>
    </Card>
  );
}

export function StoryCard({ story, index = 0 }: { story: Story; index?: number }) {
  return (
    <Card href={`/stories/${story.slug}`} className="card-premium">
      <MediaCover src={storyImage(index, story.coverId)} alt={story.title} />
      <div className="card-body">
        <p className="meta">{story.authorName || formatSydneyDate(story.publishedAt, false)}</p>
        <h3>{story.title}</h3>
        {story.excerpt ? <p>{story.excerpt}</p> : null}
        <span className="learn-more">
          Read story <span className="arrow" aria-hidden>→</span>
        </span>
      </div>
    </Card>
  );
}

export function PathwayCard({ pathway, index = 0 }: { pathway: Pathway; index?: number }) {
  const count = pathway.resources?.length;
  return (
    <Card href={`/learn/${pathway.slug}`} className="card-premium">
      <MediaCover src={programImage(pathway.slug, index)} alt={pathway.title} />
      <div className="card-body">
        <div className="card-top">
          <Badge tone="good">{count ? `${count} reads` : 'Reading pathway'}</Badge>
        </div>
        <h3>{pathway.title}</h3>
        {pathway.summary ? <p>{pathway.summary}</p> : null}
        <span className="learn-more">
          Open pathway <span className="arrow" aria-hidden>→</span>
        </span>
      </div>
    </Card>
  );
}
