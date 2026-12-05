import { Router, type Request, type Response } from 'express';
import { listQuerySchema } from '../contracts.js';
import { parseOrThrow } from '../http.js';
import { getFounder, getStartup, listStartups } from '../services/discoveryService.js';

export const discoveryRouter = Router();

discoveryRouter.get('/startups', async (req: Request, res: Response) => {
  res.json(await listStartups(parseOrThrow(listQuerySchema, req.query)));
});

discoveryRouter.get('/startups/:startupId', async (req: Request, res: Response) => {
  res.json(await getStartup(req.params.startupId as string));
});

discoveryRouter.get('/founders/:founderId', async (req: Request, res: Response) => {
  res.json(await getFounder(req.params.founderId as string));
});
