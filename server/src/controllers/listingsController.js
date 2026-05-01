import {
  createListing,
  deleteListing,
  getCategories,
  getListingById,
  getListings,
  updateListing,
} from '../services/listingsService.js';

export async function listListings(req, res, next) {
  try {
    const listings = await getListings({
      searchQuery: req.query.query || '',
      category: req.query.category || '',
    });
    res.json({ listings });
  } catch (error) {
    next(error);
  }
}

export async function getListingsCategories(req, res, next) {
  try {
    const categories = await getCategories();
    res.json({ categories });
  } catch (error) {
    next(error);
  }
}

export async function getListing(req, res, next) {
  try {
    const listing = await getListingById(Number(req.params.id));
    res.json({ listing });
  } catch (error) {
    next(error);
  }
}

export async function createListingHandler(req, res, next) {
  try {
    const listing = await createListing(req.user.userId, req.body);
    res.status(201).json({ listing, message: 'Listing created successfully.' });
  } catch (error) {
    next(error);
  }
}

export async function updateListingHandler(req, res, next) {
  try {
    const listing = await updateListing(req.user.userId, Number(req.params.id), req.body);
    res.json({ listing, message: 'Listing updated successfully.' });
  } catch (error) {
    next(error);
  }
}

export async function deleteListingHandler(req, res, next) {
  try {
    await deleteListing(req.user.userId, req.user.role, Number(req.params.id));
    res.json({ message: 'Listing deleted successfully.' });
  } catch (error) {
    next(error);
  }
}
