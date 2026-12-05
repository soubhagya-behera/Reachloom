import { Router, type Request, type Response } from 'express';
import { listQuerySchema } from '../contracts.js';
import { parseOrThrow, sessionIdOf } from '../http.js';
import { getExplanation, rankFounders } from '../services/matchingService.js';

export const matchingRouter = Router();

matchingRouter.get('/', async (req: Request, res: Response) => {
  const query = parseOrThrow(listQuerySchema, req.query);
  res.json({
    items: await rankFounders(sessionIdOf(res), query.limit),
    page: query.page,
    limit: query.limit,
  });
});

matchingRouter.get('/:founderId/explanation', async (req: Request, res: Response) => {
  res.json(await getExplanation(sessionIdOf(res), req.params.founderId as string));
});
