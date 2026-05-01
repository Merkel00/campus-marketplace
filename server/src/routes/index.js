import express from 'express';
import authRoutes from './authRoutes.js';
import listingsRoutes from './listingsRoutes.js';
import messagesRoutes from './messagesRoutes.js';
import profileRoutes from './profileRoutes.js';

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    message: 'Campus Marketplace API is running.',
    services: [
      'Auth Service',
      'Listing Management Service',
      'Listing Search Service',
      'Messaging Service',
    ],
  });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/listings', listingsRoutes);
router.use('/messages', messagesRoutes);

export default router;
