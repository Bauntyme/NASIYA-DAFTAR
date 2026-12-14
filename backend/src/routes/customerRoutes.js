import { Router } from 'express';
import * as customerController from '../controllers/customerController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(requireAuth, requireRole('user', 'admin'));

router.get('/', customerController.list);
router.post('/', customerController.create);
router.get('/:id', customerController.getOne);
router.put('/:id', customerController.update);
router.delete('/:id', customerController.remove);
router.post('/:id/remind', customerController.remind);

export default router;
