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
});

export const env = envSchema.parse(process.env);

export const config = {
  aiMode: env.OLLAMA_ENABLED === 'true' ? 'ollama_polished' : 'deterministic',
  mailEnabled: env.SMTP_ENABLED === 'true',
} as const;
