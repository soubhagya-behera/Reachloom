import { createHash, randomBytes } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../db/client.js';

// Anonymous workspace identity: a server-issued opaque token in an HttpOnly
// cookie. Only its SHA-256 hash is stored server-side, so a database leak
// does not expose live workspace credentials. The token never enters
// localStorage. Lifetime is 180 days with sliding renewal: a workspace used
// at least once per 90 days never expires underneath its owner.
const COOKIE_NAME = 'reachloom_session';
const COOKIE_PATH = '/';
const SESSION_MS = 180 * 24 * 60 * 60 * 1000;
const RENEW_AFTER_MS = SESSION_MS / 2;

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function setSessionCookie(res: Response, token: string, expiresAt: Date): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: COOKIE_PATH,
    expires: expiresAt,
  });
}

export async function getOrCreateSession(req: Request, res: Response): Promise<string> {
  const raw = req.cookies?.[COOKIE_NAME] as string | undefined;
  const now = new Date();
  if (raw) {
    const session = await prisma.demoSession.findUnique({
      where: { tokenHash: hashToken(raw) },
    });
    if (session && session.expiresAt > now) {
      res.locals.workspaceCreated = false;
      res.setHeader('x-reachloom-workspace', 'restored');
      if (session.expiresAt.getTime() - now.getTime() < RENEW_AFTER_MS) {
        const expiresAt = new Date(now.getTime() + SESSION_MS);
        await prisma.demoSession.update({ where: { id: session.id }, data: { expiresAt } });
        setSessionCookie(res, raw, expiresAt);
      }
      return session.id;
    }
    // Unknown or expired token: fall through and issue a fresh workspace.
    // The old workspace's rows are left untouched but unreachable without
    // its token; the UI surfaces this as a lost-workspace limitation rather
    // than pretending the old data was recovered.
  }

  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(now.getTime() + SESSION_MS);
  const session = await prisma.demoSession.create({
    data: { tokenHash: hashToken(token), expiresAt },
  });
  res.locals.workspaceCreated = true;
  res.setHeader('x-reachloom-workspace', 'created');
  setSessionCookie(res, token, expiresAt);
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
