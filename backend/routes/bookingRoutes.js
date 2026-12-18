import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  acceptBooking,
  cancelBooking,
  createBooking,
  getBookingById,
  getBookingRequests,
  getMyBookings,
  rejectBooking,
} from '../controllers/bookingController.js';

const router = Router();

router.use(protect);
router.post('/', createBooking);
router.get('/my', getMyBookings);
router.get('/requests', getBookingRequests);
router.get('/:id', getBookingById);
router.patch('/:id/accept', acceptBooking);
router.patch('/:id/reject', rejectBooking);
router.patch('/:id/cancel', cancelBooking);

export default router;
