import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware';
import { getUsers, updateUserRole, getStats } from '../controllers/adminController';

const router = Router();

router.use(authMiddleware);
router.use(requireRole(['admin']));

router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);
router.get('/stats', getStats);

export default router;
