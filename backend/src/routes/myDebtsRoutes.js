import { Router } from 'express';
import * as customerController from '../controllers/customerController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/', requireAuth, requireRole('customer'), customerController.myDebts);

export default router;
