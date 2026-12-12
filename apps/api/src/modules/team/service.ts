import type { z } from 'zod';
import { teamMemberUpsertSchema } from '@ohf/shared';
import { ApiError } from '../../lib/ApiError.js';
import { listQuery } from '../../lib/listQuery.js';
import { present } from '../../lib/present.js';
import { revalidate } from '../../lib/revalidate.js';
import { TeamMember } from './model.js';

type TeamInput = z.infer<typeof teamMemberUpsertSchema>;

function assign(doc: { set: (key: string, value: unknown) => void }, patch: Record<string, unknown>) {
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined) doc.set(key, value);
  }
}

async function touch(slug: string) {
  await revalidate([`team:${slug}`, 'team']);
}

export async function listTeam(query: Record<string, unknown>, scope: 'public' | 'admin') {
  const { page, limit, skip, filter } = listQuery(query, ['name', 'position', 'bio'], {
    status: scope === 'public' ? 'published' : undefined,
  });
  const [rows, total] = await Promise.all([
    TeamMember.find(filter).sort({ sortOrder: 1, name: 1 }).skip(skip).limit(limit).lean(),
    TeamMember.countDocuments(filter),
  ]);
  return { items: rows.map((row) => present(row)), total, page, limit };
}

export async function getPublishedTeamMember(slug: string) {
  const doc = await TeamMember.findOne({ slug: slug.toLowerCase(), status: 'published' });
  if (!doc) throw ApiError.notFound('Team member not found');
  return present(doc);
}

export async function getTeamMember(id: string) {
  const doc = await TeamMember.findById(id);
  if (!doc) throw ApiError.notFound('Team member not found');
  return present(doc);
}

export async function createTeamMember(input: TeamInput) {
  const doc = await TeamMember.create(input);
  if (doc.status === 'published') await touch(doc.slug);
  return present(doc);
}

export async function updateTeamMember(id: string, patch: Partial<TeamInput>) {
  const doc = await TeamMember.findById(id);
  if (!doc) throw ApiError.notFound('Team member not found');
  const previous = doc.slug;
  const wasPublished = doc.status === 'published';
  assign(doc, patch);
  await doc.save();
  if (wasPublished || doc.status === 'published' || previous !== doc.slug) {
    await touch(doc.slug);
    if (previous !== doc.slug) await touch(previous);
  }
  return present(doc);
}

export async function archiveTeamMember(id: string, permanent = false) {
  const doc = await TeamMember.findById(id);
  if (!doc) throw ApiError.notFound('Team member not found');
  const slug = doc.slug;
  if (permanent) {
    await doc.deleteOne();
  } else {
    doc.status = 'archived';
    await doc.save();
  }
  await touch(slug);
}
