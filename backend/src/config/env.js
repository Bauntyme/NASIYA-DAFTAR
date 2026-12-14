import dotenv from 'dotenv';

dotenv.config();

const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
const urlList = clientUrl
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);
const publicClientUrl = urlList.find(
  (item) => item.startsWith('https://') && !item.includes('localhost') && !item.includes('127.0.0.1')
);
const firstClientUrl = publicClientUrl || urlList[0] || 'http://localhost:3000';

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl,
  frontendUrl: process.env.FRONTEND_URL || firstClientUrl,
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  smtpFrom: process.env.SMTP_FROM || '',
  brevoApiKey: process.env.BREVO_API_KEY || '',
  resendApiKey: process.env.RESEND_API_KEY || '',
  emailWebhookUrl: process.env.EMAIL_WEBHOOK_URL || '',
  emailWebhookSecret: process.env.EMAIL_WEBHOOK_SECRET || '',
  telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
  telegramBotUsername: process.env.TELEGRAM_BOT_USERNAME || '',
};
