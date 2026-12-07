import { Router, type Request, type Response } from 'express';
import multer from 'multer';
import { createProfileSchema, factInputSchema, factUpdateSchema, updateProfileSchema } from '../contracts.js';
import { HttpError } from '../errors.js';
import { parseOrThrow, sessionIdOf } from '../http.js';
import { extractPdfText } from '../services/extractionService.js';
import {
  addFact,
  createProfile,
  deleteFact,
  getProfile,
  ingestResumeText,
  updateFact,
  updateProfile,
} from '../services/profileService.js';

export const profileRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype !== 'application/pdf' || !file.originalname.toLowerCase().endsWith('.pdf')) {
      callback(new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Only PDF uploads are supported'));
      return;
    }
    callback(null, true);
  },
});

profileRouter.get('/', async (_req: Request, res: Response) => {
  const profile = await getProfile(sessionIdOf(res));
  res.json(profile);
});

// One workspace owns one profile: the first save creates it (201); a later
// save updates personal information in place and merges any new facts
// (200). It never creates a second profile or replaces existing facts.
profileRouter.post('/', async (req: Request, res: Response) => {
  const input = parseOrThrow(createProfileSchema, req.body);
  const { profile, created } = await createProfile(sessionIdOf(res), input);
  res.status(created ? 201 : 200).json(profile);
});

profileRouter.patch('/', async (req: Request, res: Response) => {
  const input = parseOrThrow(updateProfileSchema, req.body);
  res.json(await updateProfile(sessionIdOf(res), input));
});

// Disabled for the submission MVP after the 2026-12-06 forensic incident
// (an authenticated reset permanently deleted a verified scratch profile;
// see PROJECT_STATUS.md). The endpoint rejects every request and touches no
// records; the destructive service function was removed with it.
profileRouter.post('/reset', async () => {
  throw new HttpError(410, 'RESET_DISABLED', 'Profile reset is disabled. Your workspace, profile, facts, drafts and outreach history cannot be deleted through the API.');
});

profileRouter.post('/resume', upload.single('file'), async (req: Request, res: Response) => {
  if (!req.file) throw new HttpError(422, 'UNPROCESSABLE_ENTITY', 'A PDF file is required');
  if (!req.file.buffer.subarray(0, 5).toString('latin1').startsWith('%PDF')) {
    throw new HttpError(422, 'UNPROCESSABLE_ENTITY', 'File is not a PDF');
  }
  const text = await extractPdfText(new Uint8Array(req.file.buffer));
  if (text.trim().length < 20) {
    throw new HttpError(422, 'UNPROCESSABLE_ENTITY', 'No extractable text; please enter your background manually');
  }
  const result = await ingestResumeText(sessionIdOf(res), text, req.file.originalname);
  res.status(201).json({
    profile: result.profile,
    batch: { ...result.batch, fileType: 'PDF' },
    addedCount: result.addedCount,
    duplicatesSkipped: result.duplicatesSkipped,
    conflictCount: result.conflictCount,
    extractedFrom: 'resume',
    retainedFile: false,
  });
});

profileRouter.post('/facts', async (req: Request, res: Response) => {
  const input = parseOrThrow(factInputSchema, req.body);
  const fact = await addFact(sessionIdOf(res), input);
  res.status(201).json(fact);
});

profileRouter.patch('/facts/:factId', async (req: Request, res: Response) => {
  const patch = parseOrThrow(factUpdateSchema, req.body);
  const fact = await updateFact(sessionIdOf(res), req.params.factId as string, patch);
  res.json(fact);
});

profileRouter.delete('/facts/:factId', async (req: Request, res: Response) => {
  await deleteFact(sessionIdOf(res), req.params.factId as string);
  res.status(204).end();
});
