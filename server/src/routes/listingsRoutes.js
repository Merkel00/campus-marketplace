import express from 'express';
import {
  createListingHandler,
  deleteListingHandler,
  getListing,
  getListingsCategories,
  listListings,
  updateListingHandler,
} from '../controllers/listingsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireFields } from '../middleware/validateRequest.js';

const router = express.Router();

router.get('/categories', getListingsCategories);
router.get('/', listListings);
router.get('/:id', getListing);
router.post(
  '/',
  requireAuth,
  requireFields(['title', 'description', 'price', 'category', 'itemCondition']),
  createListingHandler
);
router.put(
  '/:id',
  requireAuth,
  requireFields(['title', 'description', 'price', 'category', 'itemCondition']),
  updateListingHandler
);
router.delete('/:id', requireAuth, deleteListingHandler);

export default router;
