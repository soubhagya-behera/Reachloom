import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().max(65535).default(4000),
  DATABASE_URL: z
    .string()
    .url()
    .default('postgresql://postgres:postgres@localhost:5432/reachloom?schema=public'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  OLLAMA_ENABLED: z.enum(['true', 'false']).default('false'),
  OLLAMA_BASE_URL: z.string().default('http://127.0.0.1:11434'),
  OLLAMA_MODEL: z.string().default(''),
  OLLAMA_TIMEOUT_MS: z.coerce.number().int().positive().default(4000),
  SMTP_ENABLED: z.enum(['true', 'false']).default('false'),
  TEST_RECIPIENT_EMAIL: z.string().email().optional(),
}).superRefine((value, ctx) => {
  if (value.OLLAMA_ENABLED !== 'true') return;
  let host: string;
  try {
    host = new URL(value.OLLAMA_BASE_URL).hostname;
  } catch {
    ctx.addIssue({ code: 'custom', path: ['OLLAMA_BASE_URL'], message: 'Must be a valid URL' });
    return;
  }
  if (!['127.0.0.1', 'localhost', '::1', '[::1]'].includes(host)) {
    ctx.addIssue({ code: 'custom', path: ['OLLAMA_BASE_URL'], message: 'Ollama must run on a loopback address' });
  }
});

export const env = envSchema.parse(process.env);

export const config = {
  aiMode: env.OLLAMA_ENABLED === 'true' ? 'ollama_polished' : 'deterministic',
  mailEnabled: env.SMTP_ENABLED === 'true',
} as const;
