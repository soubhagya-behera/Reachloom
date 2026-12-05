import { Router, type Request, type Response } from 'express';
import { outreachStateSchema } from '../contracts.js';
import { parseOrThrow, sessionIdOf } from '../http.js';
import { listEvents, setOutreachState } from '../services/outreachService.js';

export const outreachRouter = Router();

outreachRouter.get('/events', async (req: Request, res: Response) => {
  const founderId = typeof req.query.founderId === 'string' ? req.query.founderId : undefined;
  res.json(await listEvents(sessionIdOf(res), founderId));
});

outreachRouter.patch('/:founderId/state', async (req: Request, res: Response) => {
  const input = parseOrThrow(outreachStateSchema, req.body);
  const event = await setOutreachState(sessionIdOf(res), req.params.founderId as string, input.state, input.note);
  res.json(event);
});
