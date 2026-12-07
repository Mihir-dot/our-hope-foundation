/** Local mockup-derived imagery under /public/media + CMS cover helpers */

const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1').replace(/\/api\/v1\/?$/, '');

export const siteMedia = {
  hero: '/media/hero-family.jpg',
  heroAlt: '/media/hero-family-alt.jpg',
  donate: '/media/donate-parent-child.jpg',
  donateScene: '/media/donate-scene.jpg',
  events: [
    '/media/event-coast-1.jpg',
    '/media/event-coast-2.jpg',
    '/media/event-coast-3.jpg',
  ],
  programs: [
    '/media/program-1.jpg',
    '/media/program-2.jpg',
    '/media/program-3.jpg',
    '/media/program-4.jpg',
    '/media/program-5.jpg',
    '/media/program-6.jpg',
  ],
  resources: ['/media/resource-1.jpg', '/media/resource-2.jpg', '/media/resource-3.jpg'],
  stories: ['/media/story-1.jpg', '/media/story-2.jpg', '/media/story-3.jpg'],
} as const;

const programBySlug: Record<string, string> = {
  'understanding-autism': siteMedia.programs[0],
  'communication-strategies': siteMedia.programs[1],
  'positive-behaviour-support': siteMedia.programs[2],
  'daily-living-skills': siteMedia.programs[3],
  'community-participation': siteMedia.programs[4],
  'ndis-navigation': siteMedia.programs[5],
};

/** Public CMS media stream URL when a coverId is set in admin. */
export function cmsMediaUrl(coverId?: string | null) {
  if (!coverId) return null;
  return `${API_ORIGIN}/api/v1/media/local/${coverId}`;
}

export function withCover(coverId: string | null | undefined, fallback: string) {
  return cmsMediaUrl(coverId) || fallback;
}

export function programImage(slug: string, index = 0, coverId?: string | null) {
  return withCover(coverId, programBySlug[slug] || siteMedia.programs[index % siteMedia.programs.length]);
}

export function eventImage(slug: string, index = 0, coverId?: string | null) {
  return withCover(coverId, siteMedia.events[Math.abs(index) % siteMedia.events.length]);
}

export function resourceImage(slug: string, index = 0, coverId?: string | null) {
  return withCover(coverId, siteMedia.resources[Math.abs(index) % siteMedia.resources.length]);
}

export function storyImage(index = 0, coverId?: string | null) {
  return withCover(coverId, siteMedia.stories[Math.abs(index) % siteMedia.stories.length]);
}
