import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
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

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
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
