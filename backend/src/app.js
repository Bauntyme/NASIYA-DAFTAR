import cors from 'cors';
import express from 'express';
import { pool } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/errorMiddleware.js';
import { createRateLimiter } from './middlewares/rateLimitMiddleware.js';
import { securityHeaders } from './middlewares/securityMiddleware.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import debtRoutes from './routes/debtRoutes.js';
import myDebtsRoutes from './routes/myDebtsRoutes.js';
import { createError } from './utils/appError.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(securityHeaders);

const allowedOrigins = env.clientUrl
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(createError('CORS siyosati bo‘yicha ruxsat berilmagan', 403));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '100kb' }));

const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 120,
  message: 'Juda ko‘p so‘rov yuborildi. Birozdan keyin qayta urinib ko‘ring',
});
app.use('/api', apiLimiter);

app.get(['/', '/api'], (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Nasiya Daftar Backend API',
    health: '/api/health',
  });
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({
      status: 'ok',
      service: 'nasiya-daftar-api',
      database: 'connected',
      uptimeSeconds: Math.round(process.uptime()),
    });
  } catch {
    res.status(503).json({
      status: 'error',
      service: 'nasiya-daftar-api',
      database: 'disconnected',
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/debts', debtRoutes);
app.use('/api/my-debts', myDebtsRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
