import { config } from '../config/env.js';
import { databaseConnected } from '../db/client.js';

export interface HealthResult {
  status: 'ok';
  aiMode: typeof config.aiMode;
  mailEnabled: boolean;
  dbConnected: boolean;
  startedAt: string;
}

const startedAt = new Date().toISOString();

export async function getHealth(): Promise<HealthResult> {
  return {
    status: 'ok',
    aiMode: config.aiMode,
    mailEnabled: config.mailEnabled,
    dbConnected: await databaseConnected(),
    startedAt,
  };
}
