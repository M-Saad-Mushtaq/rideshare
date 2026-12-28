import { Router } from 'express';
import { getUserById, updateMyProfile } from '../controllers/userController.js';
import auth from '../middleware/auth.js';

const router = Router();

router.get('/:id', getUserById);
router.put('/me', auth, updateMyProfile);

export default router;
