import { Router, type Request, type Response } from 'express';
import { generateDraftSchema, testSendSchema, updateDraftSchema } from '../contracts.js';
import { parseOrThrow, sessionIdOf } from '../http.js';
import { generateDraft, listDrafts, updateDraft } from '../services/draftService.js';
import { testSend } from '../services/outreachService.js';

export const draftsRouter = Router();

draftsRouter.post('/generate', async (req: Request, res: Response) => {
  const input = parseOrThrow(generateDraftSchema, req.body);
  res.status(201).json(await generateDraft(sessionIdOf(res), input.founderId, input.tone));
});

draftsRouter.get('/', async (_req: Request, res: Response) => {
  res.json(await listDrafts(sessionIdOf(res)));
});

draftsRouter.patch('/:draftId', async (req: Request, res: Response) => {
  const patch = parseOrThrow(updateDraftSchema, req.body);
  res.json(await updateDraft(sessionIdOf(res), req.params.draftId as string, patch));
});

draftsRouter.post('/:draftId/test-send', async (req: Request, res: Response) => {
  const input = parseOrThrow(testSendSchema, req.body);
  res.json(await testSend(sessionIdOf(res), req.params.draftId as string, input.to));
});
