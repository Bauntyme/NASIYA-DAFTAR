import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(requireAuth, requireRole('admin'));

router.get('/overview', adminController.overview);
router.patch('/users/:id/toggle', adminController.toggleStatus);
router.delete('/users/:id', adminController.removeUser);

export default router;
