import { Router } from 'express';
import * as debtController from '../controllers/debtController.js';
import { requireAuth, requireRole } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(requireAuth, requireRole('user', 'admin'));

router.post('/', debtController.create);
router.put('/:id', debtController.update);
router.patch('/:id/pay', debtController.pay);
router.delete('/:id', debtController.remove);

export default router;
