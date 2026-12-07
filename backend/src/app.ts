import { createRequire } from 'node:module';
import { join } from 'node:path';
import express from 'express';
import type { RequestHandler } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { healthRouter } from './routes/health.js';
import { profileRouter } from './routes/profile.js';
import { discoveryRouter } from './routes/discovery.js';
import { matchingRouter } from './routes/matching.js';
import { draftsRouter } from './routes/drafts.js';
import { outreachRouter } from './routes/outreach.js';
import { sessionScope } from './middleware/session.js';
import { errorHandler, notFound } from './middleware/error.js';

type HelmetFactory = () => RequestHandler;

function loadHelmetExport(): unknown {
  let require: ReturnType<typeof createRequire>;
  try {
    require = createRequire(import.meta.url);
  } catch {
    require = createRequire(join(process.cwd(), 'package.json'));
  }
  return require('helmet');
}

const helmetExport: unknown = loadHelmetExport();

function isHelmetFactory(value: unknown): value is HelmetFactory {
  return typeof value === 'function';
}

if (!isHelmetFactory(helmetExport)) {
  throw new TypeError('Helmet did not export a callable middleware factory');
}

const helmet = helmetExport;
const configuredOrigins = env.CORS_ORIGIN.split(',').map((value) => value.trim()).filter(Boolean);
const LOOPBACK_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d{1,5})?$/;

function corsOrigin(origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void): void {
  // Non-browser clients (curl, server-to-server) send no Origin and are unaffected.
  if (!origin) {
    callback(null, true);
    return;
  }
  if (configuredOrigins.includes(origin)) {
    callback(null, true);
    return;
  }
  // Local development: the SPA may be opened via 127.0.0.1 or on a fallback
  // Vite port (5174+). Allow loopback origins outside production so a valid
  // local page is never blocked by CORS; production stays strictly allowlisted.
  if (env.NODE_ENV !== 'production' && LOOPBACK_ORIGIN.test(origin)) {
    callback(null, true);
    return;
  }
  callback(null, false);
}

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  // x-reachloom-workspace is read by the frontend (lost-workspace notice
  // gating); without exposing it, cross-origin JS cannot read the header
  // even though it arrives on the wire.
  app.use(cors({ origin: corsOrigin, credentials: true, exposedHeaders: ['x-reachloom-workspace'] }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));
  app.use(cookieParser());

  app.use('/api/health', healthRouter);

  app.use('/api', (req, res, next) => {
    if (req.path.startsWith('/health')) {
      next();
      return;
    }
    sessionScope(req, res, next);
  });
  app.use('/api/profile', profileRouter);
  app.use('/api', discoveryRouter);
  app.use('/api/matches', matchingRouter);
  app.use('/api/drafts', draftsRouter);
  app.use('/api/outreach', outreachRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
