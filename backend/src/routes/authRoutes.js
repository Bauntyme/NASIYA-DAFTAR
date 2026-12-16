import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';
import { createRateLimiter } from '../middlewares/rateLimitMiddleware.js';

const router = Router();

const requestCodeLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 12,
  message: 'Tasdiqlash kodi juda ko‘p so‘raldi. Birozdan keyin urinib ko‘ring',
});

const authAttemptLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 25,
  message: 'Kirish yoki tasdiqlash urinishlari ko‘payib ketdi. Biroz kuting',
});

router.post('/request-code', requestCodeLimiter, authController.requestCode);
router.post('/verify-register', authAttemptLimiter, authController.verifyRegister);
router.post('/login', authAttemptLimiter, authController.login);
router.get('/me', requireAuth, authController.me);

export default router;
