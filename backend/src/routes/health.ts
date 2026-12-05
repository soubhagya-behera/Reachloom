import { Router, type Request, type Response } from 'express';
import { getHealth } from '../services/healthService.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req: Request, res: Response) => {
  const health = await getHealth();
  res.status(200).json(health);
});
