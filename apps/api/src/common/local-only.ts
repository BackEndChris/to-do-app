import type { NextFunction, Request, Response } from 'express';

/**
 * The API holds personal data and has no login, so only the app itself may call it.
 * Checking Host blocks DNS rebinding; checking Origin blocks other web pages.
 */
export function localOnly(req: Request, res: Response, next: NextFunction) {
  const host = req.headers.host ?? '';
  const origin = req.headers.origin;
  const isLocal = /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host);
  if (!isLocal || (origin !== undefined && origin !== `http://${host}`)) {
    res.status(403).json({ message: 'Forbidden' });
    return;
  }
  next();
}
