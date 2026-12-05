import type { NextFunction, Request, Response } from 'express';

export interface ApiError extends Error {
  status?: number;
  code?: string;
  details?: unknown;
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Route not found', details: [], requestId: crypto.randomUUID() },
  });
}

export function errorHandler(err: ApiError, _req: Request, res: Response, _next: NextFunction): void {
  void _next;
  const status = err.status ?? 500;
  const code = err.code ?? (status === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR');
  if (status === 500) console.error('[error]', err.message);
  res.status(status).json({
    error: {
      code,
      message: status === 500 ? 'Unexpected error' : err.message,
      details: err.details ?? [],
      requestId: crypto.randomUUID(),
    },
  });
}
