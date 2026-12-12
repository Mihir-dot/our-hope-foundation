import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '@ohf/shared';
import { env } from '../config/env.js';
import { ApiError } from '../lib/ApiError.js';
import { User } from '../modules/users/model.js';

type AccessPayload = { sub: string; email: string; role: Role; name: string };

export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  if (!token) return next(ApiError.unauthorized());

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessPayload;
    const user = await User.findById(payload.sub)
      .select('email role name disabled')
      .lean<{ _id: unknown; email: string; role: Role; name: string; disabled?: boolean } | null>();
    if (!user || user.disabled) {
      return next(ApiError.unauthorized('Account is disabled or no longer active'));
    }
    req.user = {
      id: String(user._id),
      email: user.email,
      role: user.role,
      name: user.name,
    };
    next();
  } catch {
    next(ApiError.unauthorized('Invalid or expired token'));
  }
}

export function authorize(...allowed: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (req.user.role === 'owner') return next();
    if (!allowed.includes(req.user.role)) return next(ApiError.forbidden());
    next();
  };
}
