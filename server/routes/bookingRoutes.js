import { Router } from 'express';
import { createBooking, getMyBookings } from '../controllers/bookingController.js';
import auth from '../middleware/auth.js';

const router = Router();

router.post('/', auth, createBooking);
router.get('/me', auth, getMyBookings);

export default router;
