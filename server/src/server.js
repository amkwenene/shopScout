/* eslint-disable no-console */
import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { ensureUploadDir } from './utils/files.js';

async function start() {
  await ensureUploadDir();
  await prisma.$connect();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`ShopScout API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
    console.log(`Uploads directory: ${env.uploadDir}`);
    console.log(`Client build: ${env.clientDistPath}`);
  });

  let shuttingDown = false;
  const shutdown = async (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`\n${signal} received. Shutting down gracefully...`);

    const forceExit = setTimeout(() => {
      console.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 10000);
    forceExit.unref();

    server.close(async () => {
      try {
        await prisma.$disconnect();
      } finally {
        clearTimeout(forceExit);
        process.exit(0);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch(async (error) => {
  console.error('Failed to start server:', error);
  await prisma.$disconnect().catch(() => {});
  process.exit(1);
});
