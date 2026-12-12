import { Router } from 'express';
import type { Request, Response } from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import { asyncHandler } from '../../lib/asyncHandler.js';
import { paginationMeta, sendSuccess } from '../../lib/apiResponse.js';
import { listQuery } from '../../lib/listQuery.js';
import { present } from '../../lib/present.js';
import { AuditLog } from './model.js';

const listAudit = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip, filter } = listQuery(req.query as Record<string, unknown>, [
    'action',
    'entity',
    'summary',
  ]);
  const [rows, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ at: -1 })
      .skip(skip)
      .limit(limit)
      .populate('actorId', 'name email role')
      .lean(),
    AuditLog.countDocuments(filter),
  ]);
  const items = rows.map((row) => {
    const out = present<Record<string, unknown>>(row);
    const actor = row.actorId as { name?: string; email?: string; role?: string } | null | undefined;
    if (actor && typeof actor === 'object') {
      out.actorName = actor.name || '';
      out.actorEmail = actor.email || '';
      out.actorRole = actor.role || '';
    }
    return out;
  });
  sendSuccess(res, items, paginationMeta(page, limit, total));
});

const router = Router();
router.use(authenticate, authorize('admin'));
router.get('/', listAudit);

export default router;
