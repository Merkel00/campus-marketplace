import express from 'express';
import { login, me, register, verifyEmail } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireFields } from '../middleware/validateRequest.js';

const router = express.Router();

router.post('/register', requireFields(['fullName', 'email', 'password']), register);
router.post('/verify-email', requireFields(['email', 'code']), verifyEmail);
router.post('/login', requireFields(['email', 'password']), login);
router.get('/me', requireAuth, me);

export default router;
