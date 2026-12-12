import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { invalidateServerFetchCache } from '@/lib/api';

const HOME_IMPACT_TAGS = new Set(['page:home', 'pages', 'programs', 'events', 'team', 'menus', 'settings']);
const EXPLORE_IMPACT_TAGS = new Set(['pathways', 'resources', 'stories']);

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const header = request.headers.get('x-revalidate-secret');

  if (!secret || header !== secret) {
    return NextResponse.json({ success: false, error: { message: 'Unauthorized' } }, { status: 401 });
  }

  let tags: string[] = [];
  try {
    const body = (await request.json()) as { tags?: unknown };
    if (Array.isArray(body.tags)) {
      tags = body.tags.filter((tag): tag is string => typeof tag === 'string' && tag.length > 0);
    }
  } catch {
    return NextResponse.json({ success: false, error: { message: 'Invalid JSON body' } }, { status: 400 });
  }

  for (const tag of tags) {
    revalidateTag(tag);
  }
  if (tags.some((tag) => HOME_IMPACT_TAGS.has(tag))) {
    revalidatePath('/');
    revalidatePath('/', 'layout');
  }
  if (tags.some((tag) => EXPLORE_IMPACT_TAGS.has(tag))) {
    revalidatePath('/explore');
  }
  if (tags.includes('programs')) revalidatePath('/programs');
  if (tags.includes('events')) revalidatePath('/events');
  if (tags.includes('resources')) revalidatePath('/resources');
  if (tags.includes('stories')) revalidatePath('/stories');
  if (tags.includes('pathways')) revalidatePath('/learn');
  if (tags.includes('pages')) revalidatePath('/sitemap.xml');

  invalidateServerFetchCache(tags);

  return NextResponse.json({ success: true, data: { revalidated: tags } });
}
