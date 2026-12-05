import type { z } from 'zod';
import { HttpError } from './errors.js';

export function parseOrThrow<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Request validation failed', result.error.issues);
  }
  return result.data;
}

export function sessionIdOf(res: { locals: Record<string, unknown> }): string {
  const id = res.locals.sessionId;
  if (typeof id !== 'string') throw new HttpError(401, 'UNAUTHORIZED', 'Session required');
  return id;
}
