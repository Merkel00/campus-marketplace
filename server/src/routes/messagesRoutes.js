import express from 'express';
import { getMessages, sendMessageHandler } from '../controllers/messagesController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireFields } from '../middleware/validateRequest.js';

const router = express.Router();

router.get('/:listingId', requireAuth, getMessages);
router.post('/', requireAuth, requireFields(['listingId', 'content']), sendMessageHandler);

export default router;
