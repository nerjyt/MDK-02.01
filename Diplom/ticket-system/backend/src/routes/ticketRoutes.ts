import { Router } from 'express';
import { authMiddleware, requireRole } from '../middleware/authMiddleware';
import {
  createTicket,
  getTickets,
  getTicketById,
  updateTicketStatus,
  addCommentToTicket,
  getTicketComments,
} from '../controllers/ticketController';

const router = Router();

router.use(authMiddleware);

router.post('/', createTicket);
router.get('/', getTickets);
router.get('/:id', getTicketById);
router.patch('/:id/status', requireRole(['support', 'admin']), updateTicketStatus);
router.post('/:id/comments', addCommentToTicket);
router.get('/:id/comments', getTicketComments);

export default router;
