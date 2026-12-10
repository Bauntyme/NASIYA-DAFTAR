import app from './app.js';
import { startTelegramBot } from './bot/telegramBot.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

async function bootstrap() {
  await connectDB();

  app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`);
  });

  startTelegramBot();
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
