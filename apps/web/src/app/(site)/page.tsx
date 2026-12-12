import type { Metadata } from 'next';
import { brand } from '@ohf/shared';
import { BlockRenderer } from '@/components/blocks/BlockRenderer';
import { getPage } from '@/lib/content';
import type { ContentBlock } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('home');
  return {
    title: { absolute: page?.seo?.title || 'Our Hope Foundation' },
    description: page?.seo?.description || brand.tagline,
  };
}

/** Fallback matches the Foundation design brief homepage order (01–13). */
const fallback: ContentBlock[] = [
  {
    id: 'home-hero',
    type: 'hero',
    data: {
      eyebrow: brand.missionLine,
      title: brand.heroHeadline,
      text: 'Practical education, resources and connection for parents and carers of children with disability across Australia.',
      primaryCta: { label: 'Explore Our Work', href: '/explore' },
      secondaryCta: { label: 'Donate Now', href: '/donate' },
      image: '/media/hero-family.jpg',
      imageAlt: 'Family learning together at home',
    },
  },
  {
    id: 'home-who',
    type: 'splitFeature',
    data: {
      eyebrow: 'Who We Are',
      title: 'Our Hope Foundation',
      text: 'Placeholder introduction — the Foundation will approve the final Who We Are wording. We exist so families of people with disability can learn together.',
      cta: { label: 'Read more about us', href: '/about' },
    },
  },
  {
    id: 'home-mission-vision',
    type: 'missionVision',
    data: {
      title: 'Our Mission & Vision',
      missionTitle: 'Mission',
      mission: 'Placeholder mission — approved wording will replace this text.',
      visionTitle: 'Vision',
      vision: 'Placeholder vision — approved wording will replace this text.',
    },
  },
  {
    id: 'home-what-we-do',
    type: 'cardGrid',
    data: {
      eyebrow: 'What We Do',
      title: 'Education, resources and community',
      text: 'A concise overview of the Foundation’s work.',
      items: [
        { eyebrow: 'Learn', title: 'Programs', text: 'Workshops and webinars for families.', href: '/programs' },
        { eyebrow: 'Read', title: 'Resources', text: 'Tip sheets, articles and recordings.', href: '/resources' },
        { eyebrow: 'Connect', title: 'Events', text: 'Upcoming webinars and community sessions.', href: '/events' },
      ],
    },
  },
  {
    id: 'home-values',
    type: 'valuesRow',
    data: {
      title: 'Our Values',
      text: 'Placeholder values until the Foundation supplies the approved list.',
      items: [
        { title: 'Respect', text: 'We speak plainly and listen to families.', icon: 'heart' },
        { title: 'Clarity', text: 'We explain learning without jargon.', icon: 'signpost' },
        { title: 'Community', text: 'We connect people so no family learns alone.', icon: 'school' },
      ],
    },
  },
  {
    id: 'home-team',
    type: 'teamList',
    data: {
      title: 'Our Team',
      text: 'Published team profiles appear here. Placeholders stay until approved photographs and biographies are supplied.',
      limit: 8,
    },
  },
  {
    id: 'home-explore',
    type: 'exploreLearn',
    data: {
      title: 'Explore & Learn',
      text: 'Pathways, resources and stories in one place.',
      items: [
        { title: 'Learning pathways', text: 'Reading paths for the stage your family is in.', href: '/learn', icon: 'school' },
        { title: 'Resources', text: 'Tip sheets, articles and recordings you can use this week.', href: '/resources', icon: 'signpost' },
        { title: 'Stories', text: 'Honest family moments that help others feel less alone.', href: '/stories', icon: 'heart' },
      ],
    },
  },
  {
    id: 'home-programs',
    type: 'programList',
    data: { title: 'Our Programs', text: 'Selected published programs.', limit: 3, featured: true },
  },
  {
    id: 'home-events',
    type: 'eventList',
    data: { title: 'Upcoming Events', limit: 3 },
  },
  {
    id: 'home-involved',
    type: 'cardGrid',
    data: {
      eyebrow: 'Get Involved',
      title: 'Help families learn with confidence',
      text: 'Volunteer, partner, or support the Foundation.',
      items: [
        { eyebrow: 'Volunteer', title: 'Give your time', text: 'Share skills with families.', href: '/get-involved/volunteer' },
        { eyebrow: 'Partner', title: 'Partnerships', text: 'Work with the Foundation.', href: '/get-involved/partnerships' },
        { eyebrow: 'Support', title: 'Support Our Foundation', text: 'Fund practical family education.', href: '/get-involved/support' },
      ],
    },
  },
  {
    id: 'home-donate',
    type: 'ctaBand',
    data: {
      title: 'Donate & Support',
      text: 'Gifts fund workshops, resources and community events.',
      cta: { label: 'Donate Now', href: '/donate' },
    },
  },
  {
    id: 'home-newsletter-contact',
    type: 'newsletterContact',
    data: {
      title: 'Letters for families',
      text: 'Occasional notes about workshops, resources and events. No noise.',
      contactTitle: 'Talk with us',
      contactText: 'Program questions, partnerships and media requests are welcome.',
    },
  },
];

export default async function HomePage() {
  const page = await getPage('home');
  return <BlockRenderer blocks={page?.blocks?.length ? page.blocks : fallback} animate />;
}
