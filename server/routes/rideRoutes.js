import { Router } from 'express';
import { getRides, getRideById, createRide, updateRide, cancelRide } from '../controllers/rideController.js';
import auth from '../middleware/auth.js';

const router = Router();

router.get('/', getRides);
router.get('/:id', getRideById);
router.post('/', auth, createRide);
router.put('/:id', auth, updateRide);
router.patch('/:id/cancel', auth, cancelRide);

export default router;
