import { brand } from '@ohf/shared';
import { connectDb } from '../config/db.js';
import { logger } from '../lib/logger.js';
import { Menu } from '../modules/menus/model.js';
import { Page } from '../modules/pages/model.js';
import { TeamMember } from '../modules/team/model.js';

const headerItems = [
  {
    label: 'Home',
    href: '/',
  },
  {
    label: 'Explore & Learn',
    href: '/explore',
    description: 'Pathways, resources, stories, articles and downloads.',
    children: [
      { label: 'Explore & Learn hub', href: '/explore' },
      { label: 'Learning pathways', href: '/learn' },
      { label: 'Resources', href: '/resources' },
      { label: 'Stories', href: '/stories' },
      { label: 'Articles & guides', href: '/resources?type=article' },
      { label: 'Videos & downloads', href: '/resources?type=webinar-recording' },
    ],
  },
  {
    label: 'Programs',
    href: '/programs',
    description: 'Practical learning for parents, carers, siblings and guardians.',
    children: [
      { label: 'All programs', href: '/programs' },
      { label: 'Understanding Autism', href: '/programs/understanding-autism' },
      { label: 'Communication Strategies', href: '/programs/communication-strategies' },
      { label: 'Positive Behaviour Support', href: '/programs/positive-behaviour-support' },
      { label: 'NDIS Navigation', href: '/programs/ndis-navigation' },
    ],
  },
  {
    label: 'Events',
    href: '/events',
    description: 'Webinars and community sessions across Australia.',
    children: [
      { label: 'Upcoming events', href: '/events?when=upcoming' },
      { label: 'Past events', href: '/events?when=past' },
    ],
  },
  {
    label: 'Get Involved',
    href: '/get-involved',
    description: 'Volunteer, partner, or support the Foundation.',
    children: [
      { label: 'Ways to help', href: '/get-involved' },
      { label: 'Volunteer', href: '/get-involved/volunteer' },
      { label: 'Partnerships', href: '/get-involved/partnerships' },
      { label: 'Support Our Foundation', href: '/get-involved/support' },
    ],
  },
  {
    label: 'Contact Us',
    href: '/contact',
    description: 'Contact details and the enquiry form.',
    children: [
      { label: 'Contact & enquiry', href: '/contact' },
      { label: 'About Our Hope', href: '/about' },
    ],
  },
  { label: 'Donate', href: '/donate' },
];

const homeBlocks = [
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
      text: "A concise overview of the Foundation's work.",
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

function rich(slug: string, paragraphs: string[]) {
  return [
    {
      id: `${slug}-body`,
      type: 'richText',
      data: { html: paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join('') },
    },
  ];
}

async function upsertPage(page: {
  title: string;
  slug: string;
  status: string;
  seo?: { title?: string; description?: string };
  blocks: Record<string, unknown>[];
}) {
  await Page.findOneAndUpdate({ slug: page.slug }, { $set: page }, { upsert: true, new: true });
}

async function main() {
  await connectDb();

  await Menu.findOneAndUpdate({ location: 'header' }, { $set: { items: headerItems } }, { upsert: true });
  await Menu.findOneAndUpdate(
    { location: 'footer' },
    {
      $set: {
        items: [
          { label: 'About', href: '/about' },
          { label: 'Explore & Learn', href: '/explore' },
          { label: 'Programs', href: '/programs' },
          { label: 'Contact Us', href: '/contact' },
          { label: 'Donate', href: '/donate' },
        ],
      },
    },
    { upsert: true },
  );

  await upsertPage({
    title: 'Home',
    slug: 'home',
    status: 'published',
    seo: { title: 'Our Hope Foundation', description: brand.tagline },
    blocks: homeBlocks,
  });

  await upsertPage({
    title: 'Volunteer',
    slug: 'volunteer',
    status: 'published',
    blocks: rich('volunteer', [
      'Placeholder volunteer page. The Foundation will approve the final wording before go-live.',
      'Volunteers who may be around people under 18 need a Working with Children Check before they start.',
    ]),
  });
  await upsertPage({
    title: 'Partnerships',
    slug: 'partnerships',
    status: 'published',
    blocks: rich('partnerships', [
      'Placeholder partnerships page. Organisations that want to work with Our Hope Foundation can write through Contact Us.',
    ]),
  });
  await upsertPage({
    title: 'Support Our Foundation',
    slug: 'support-our-foundation',
    status: 'published',
    blocks: rich('support', [
      'Placeholder support page. Gifts fund workshops, resources and community events for families.',
      'Visit Donate to give, or Contact Us if you have another way to help.',
    ]),
  });

  const placeholders = [
    {
      name: 'Team member one',
      slug: 'team-member-one',
      position: 'Role placeholder',
      bio: 'Placeholder biography. Replace with an approved name, photograph and biography from the Foundation.',
      sortOrder: 1,
      status: 'published',
    },
    {
      name: 'Team member two',
      slug: 'team-member-two',
      position: 'Role placeholder',
      bio: 'Placeholder biography. Replace with an approved name, photograph and biography from the Foundation.',
      sortOrder: 2,
      status: 'published',
    },
  ];

  for (const member of placeholders) {
    await TeamMember.findOneAndUpdate({ slug: member.slug }, { $set: member }, { upsert: true, new: true });
  }

  logger.info('Aligned menus, homepage, Get Involved pages and team placeholders to the design brief');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
