import express from 'express';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireFields } from '../middleware/validateRequest.js';

const router = express.Router();

router.get('/', requireAuth, getProfile);
router.put('/', requireAuth, requireFields(['fullName']), updateProfile);

export default router;
