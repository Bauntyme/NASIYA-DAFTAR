import app from './app.js';
import { startTelegramBot, stopTelegramBot } from './bot/telegramBot.js';
import { connectDB, pool } from './config/db.js';
import { env } from './config/env.js';

async function bootstrap() {
  await connectDB();

  const server = app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`);
  });

  startTelegramBot();

  const shutdown = (signal) => {
    console.log(`${signal} qabul qilindi, server to‘xtatilmoqda...`);
    stopTelegramBot();
    server.close(async () => {
      await pool.end().catch(() => {});
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
