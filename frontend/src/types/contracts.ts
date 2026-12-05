import { z } from 'zod';

export const healthSchema = z.object({
  status: z.literal('ok'),
  aiMode: z.enum(['deterministic', 'ollama_polished']),
  mailEnabled: z.boolean(),
  dbConnected: z.boolean(),
  startedAt: z.string(),
});

export type HealthResponse = z.infer<typeof healthSchema>;
