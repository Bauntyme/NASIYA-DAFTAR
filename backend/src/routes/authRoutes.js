import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/request-code', authController.requestCode);
router.post('/verify-register', authController.verifyRegister);
router.post('/login', authController.login);
router.get('/me', requireAuth, authController.me);

export default router;
