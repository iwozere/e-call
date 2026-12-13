import type { NextFunction, Request, Response } from 'express';
import { nanoid } from 'nanoid';
import type { AppEnv } from '../config/env.js';
import { hashClientIp } from '../util/ipHash.js';

export function requestContextMiddleware(env: AppEnv) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const incoming = req.get('x-request-id');
    const requestId =
      typeof incoming === 'string' && incoming.trim().length > 0 ? incoming.trim() : nanoid(16);
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    // req.ip already honours the app's 'trust proxy' setting, so audit logs and rate limits agree.
    req.sourceIpHash = hashClientIp(req.ip, env.auditIpSalt);

    const ua = req.headers['user-agent'];
    req.userAgent = typeof ua === 'string' ? ua : undefined;

    next();
  };
}
