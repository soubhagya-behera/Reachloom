import { Router, type Request, type Response } from 'express';
import multer from 'multer';
import { createProfileSchema, factInputSchema, factUpdateSchema } from '../contracts.js';
import { HttpError } from '../errors.js';
import { parseOrThrow, sessionIdOf } from '../http.js';
import { extractPdfText } from '../services/extractionService.js';
import {
  addFact,
  createProfile,
  createProfileFromText,
  deleteFact,
  getProfile,
  updateFact,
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

profileRouter.post('/', async (req: Request, res: Response) => {
  const input = parseOrThrow(createProfileSchema, req.body);
  const profile = await createProfile(sessionIdOf(res), input);
  res.status(201).json(profile);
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
  const profile = await createProfileFromText(sessionIdOf(res), text, 'Resume background');
  res.status(201).json({ profile, extractedFrom: 'resume', retainedFile: false });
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
