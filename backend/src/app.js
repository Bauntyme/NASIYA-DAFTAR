import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/errorMiddleware.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import debtRoutes from './routes/debtRoutes.js';
import myDebtsRoutes from './routes/myDebtsRoutes.js';

const app = express();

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
        callback(new Error('CORS siyosati bo‘yicha ruxsat berilmagan'));
      }
    },
    credentials: true,
  })
);

app.use(express.json());

app.get(['/', '/api'], (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'Nasiya Daftar Backend API',
    health: '/api/health',
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'nasiya-daftar-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/debts', debtRoutes);
app.use('/api/my-debts', myDebtsRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
