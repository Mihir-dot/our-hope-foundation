import type { Request, Response } from 'express';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { sendSuccess } from '../../lib/apiResponse.js';
import { escapeRegex, queryString } from '../../lib/listQuery.js';
import { present } from '../../lib/present.js';
import { Event } from '../events/model.js';
import { Page } from '../pages/model.js';
import { Pathway } from '../pathways/model.js';
import { Program } from '../programs/model.js';
import { Resource } from '../resources/model.js';
import { Story } from '../stories/model.js';
import { TeamMember } from '../team/model.js';

export const search = asyncHandler(async (req: Request, res: Response) => {
  const q = queryString(req.query.q);
  if (q.length < 2) {
    sendSuccess(res, { programs: [], resources: [], stories: [], events: [], pathways: [], team: [], pages: [] });
    return;
  }
  const rx = new RegExp(escapeRegex(q), 'i');
  const published = { status: 'published' as const };
  const [programs, resources, stories, events, pathways, team, pages] = await Promise.all([
    Program.find({ ...published, $or: [{ title: rx }, { summary: rx }, { body: rx }] })
      .limit(8)
      .select('title slug summary format')
      .lean(),
    Resource.find({ ...published, $or: [{ title: rx }, { summary: rx }, { body: rx }] })
      .limit(8)
      .select('title slug summary type')
      .lean(),
    Story.find({ ...published, $or: [{ title: rx }, { excerpt: rx }, { body: rx }] })
      .limit(8)
      .select('title slug excerpt')
      .lean(),
    Event.find({ ...published, $or: [{ title: rx }, { summary: rx }, { body: rx }] })
      .limit(8)
      .select('title slug summary startAt format')
      .lean(),
    Pathway.find({ ...published, $or: [{ title: rx }, { summary: rx }] })
      .limit(8)
      .select('title slug summary')
      .lean(),
    TeamMember.find({ ...published, $or: [{ name: rx }, { position: rx }, { bio: rx }] })
      .limit(8)
      .select('name slug position bio')
      .lean(),
    Page.find({ ...published, slug: { $ne: 'home' }, $or: [{ title: rx }, { 'seo.description': rx }] })
      .limit(8)
      .select('title slug seo')
      .lean(),
  ]);
  sendSuccess(res, {
    programs: programs.map((item) => present(item)),
    resources: resources.map((item) => present(item)),
    stories: stories.map((item) => present(item)),
    events: events.map((item) => present(item)),
    pathways: pathways.map((item) => present(item)),
    team: team.map((item) => present(item)),
    pages: pages.map((item) => present(item)),
  });
});
