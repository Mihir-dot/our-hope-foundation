import type { MetadataRoute } from 'next';
import { listEvents, listPages, listPathways, listPrograms, listResources, listStories, listTeam } from '@/lib/content';
import { publicPathForPage } from '@/lib/routes';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const staticPaths = [
    '/',
    '/about',
    '/explore',
    '/programs',
    '/learn',
    '/events',
    '/resources',
    '/stories',
    '/donate',
    '/get-involved',
    '/get-involved/volunteer',
    '/get-involved/partnerships',
    '/get-involved/support',
    '/contact',
    '/search',
    '/privacy',
    '/terms',
    '/accessibility',
    '/donor-terms',
    '/child-safety',
  ];
  const [pages, programs, pathways, events, resources, stories, team] = await Promise.all([
    listPages({ limit: 50 }),
    listPrograms({ limit: 50 }),
    listPathways({ limit: 50 }),
    listEvents({ limit: 50 }),
    listResources({ limit: 50 }),
    listStories({ limit: 50 }),
    listTeam({ limit: 50 }),
  ]);
  const dynamicPaths = [
    ...pages.items.map((item) => publicPathForPage(item.slug)),
    ...programs.items.map((item) => `/programs/${item.slug}`),
    ...pathways.items.map((item) => `/learn/${item.slug}`),
    ...events.items.map((item) => `/events/${item.slug}`),
    ...resources.items.map((item) => `/resources/${item.slug}`),
    ...stories.items.map((item) => `/stories/${item.slug}`),
    ...team.items.map((item) => `/team/${item.slug}`),
  ];

  const unique = Array.from(new Set([...staticPaths, ...dynamicPaths]));
  return unique.map((path) => ({
    url: new URL(path, base).toString(),
    changeFrequency: path === '/' ? 'daily' : 'weekly',
    priority: path === '/' ? 1 : 0.7,
  }));
}
