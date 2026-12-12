import type { MenuItem } from './types';

/** Primary nav aligned to the Foundation design brief. Donate is a separate header CTA. */
export const primaryNav: MenuItem[] = [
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
];
