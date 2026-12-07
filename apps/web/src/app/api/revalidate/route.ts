import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { invalidateServerFetchCache } from '@/lib/api';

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
  invalidateServerFetchCache(tags);

  return NextResponse.json({ success: true, data: { revalidated: tags } });
}
