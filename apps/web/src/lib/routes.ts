export function publicPathForPage(slug?: string | null) {
  const clean = (slug || '').trim().toLowerCase();
  if (!clean || clean === 'home') return '/';
  if (clean === 'volunteer') return '/get-involved/volunteer';
  if (clean === 'partnerships') return '/get-involved/partnerships';
  if (clean === 'support-our-foundation') return '/get-involved/support';
  return `/${clean}`;
}
