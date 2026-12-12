import type { Request, Response } from 'express';
import { param } from '../../lib/params.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { paginationMeta, sendSuccess } from '../../lib/apiResponse.js';
import { ApiError } from '../../lib/ApiError.js';
import { writeAudit } from '../../lib/audit.js';
import {
  archiveTeamMember,
  createTeamMember,
  getPublishedTeamMember,
  getTeamMember,
  listTeam,
  updateTeamMember,
} from './service.js';

export const listPublic = asyncHandler(async (req: Request, res: Response) => {
  const result = await listTeam(req.query as Record<string, unknown>, 'public');
  sendSuccess(res, result.items, paginationMeta(result.page, result.limit, result.total));
});

export const getPublic = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await getPublishedTeamMember(param(req.params.slug)));
});

export const listAdmin = asyncHandler(async (req: Request, res: Response) => {
  const result = await listTeam(req.query as Record<string, unknown>, 'admin');
  sendSuccess(res, result.items, paginationMeta(result.page, result.limit, result.total));
});

export const getAdmin = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await getTeamMember(param(req.params.id)));
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const item = await createTeamMember(req.body);
  await writeAudit(req, 'team.create', 'team', String(item.id), String(item.name ?? ''));
  sendSuccess(res, item, undefined, 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const item = await updateTeamMember(param(req.params.id), req.body);
  await writeAudit(req, 'team.update', 'team', param(req.params.id));
  sendSuccess(res, item);
});

export const archive = asyncHandler(async (req: Request, res: Response) => {
  const permanent = req.query.permanent === 'true';
  if (permanent && req.user?.role !== 'owner' && req.user?.role !== 'admin') {
    throw ApiError.forbidden('Only an owner or admin can permanently delete records');
  }
  await archiveTeamMember(param(req.params.id), permanent);
  await writeAudit(req, permanent ? 'team.delete' : 'team.archive', 'team', param(req.params.id));
  sendSuccess(res, { ok: true });
});
