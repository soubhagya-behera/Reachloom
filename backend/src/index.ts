import { env } from './config/env.js';
import app from './app.js';
import { prisma } from './db/client.js';

export default app;

const server = app.listen(env.PORT, () => {
  console.log(`[reachloom] API listening on http://localhost:${env.PORT}`);
});

async function shutdown(): Promise<void> {
  server.close(() => {
    void prisma.$disconnect().finally(() => process.exit(0));
  });
}

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());
