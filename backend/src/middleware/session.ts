import { createHash, randomBytes } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../db/client.js';

const COOKIE_NAME = 'reachloom_session';
const SESSION_HOURS = 12;

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function getOrCreateSession(req: Request, res: Response): Promise<string> {
  const raw = req.cookies?.[COOKIE_NAME] as string | undefined;
  if (raw) {
    const session = await prisma.demoSession.findUnique({
      where: { tokenHash: hashToken(raw) },
    });
    if (session && session.expiresAt > new Date()) return session.id;
  }

  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
  const session = await prisma.demoSession.create({
    data: { tokenHash: hashToken(token), expiresAt },
  });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
  });
  return session.id;
}

export function sessionScope(req: Request, res: Response, next: NextFunction): void {
  void getOrCreateSession(req, res)
    .then((sessionId) => {
      res.locals.sessionId = sessionId;
      next();
    })
    .catch(next);
}
