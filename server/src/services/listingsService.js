import { query } from '../db/query.js';
import { createError } from '../utils/appError.js';
import { buildListingsSearch } from './searchService.js';

function mapListing(row) {
  return {
    id: row.id,
    sellerId: row.seller_id,
    sellerName: row.seller_name,
    sellerEmail: row.seller_email,
    title: row.title,
    description: row.description,
    price: Number(row.price),
    category: row.category,
    itemCondition: row.item_condition,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeImageUrl(imageUrl = '') {
  const trimmedUrl = imageUrl.trim();

  if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
    throw createError(400, 'Image URL must start with http:// or https://.');
  }

  return trimmedUrl;
}

export async function getCategories() {
  const result = await query(
    `SELECT DISTINCT category, COUNT(*) as count
     FROM listings
     GROUP BY category
     ORDER BY count DESC, category ASC`
  );
  
  return result.rows.map(row => ({
    name: row.category,
    count: Number(row.count),
  }));
}

export async function getListings({ searchQuery, category }) {
  const { values, whereClause } = buildListingsSearch({ searchQuery, category });

  const result = await query(
    `SELECT l.id, l.seller_id, l.title, l.description, l.price, l.category, l.item_condition, l.image_url,
            l.created_at, l.updated_at, u.full_name AS seller_name, u.email AS seller_email
     FROM listings l
     INNER JOIN users u ON u.id = l.seller_id
     ${whereClause}
     ORDER BY l.created_at DESC`,
    values
  );

  return result.rows.map(mapListing);
}

export async function getListingById(id) {
  const result = await query(
    `SELECT l.id, l.seller_id, l.title, l.description, l.price, l.category, l.item_condition, l.image_url,
            l.created_at, l.updated_at, u.full_name AS seller_name, u.email AS seller_email
     FROM listings l
     INNER JOIN users u ON u.id = l.seller_id
     WHERE l.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    throw createError(404, 'Listing not found.');
  }

  return mapListing(result.rows[0]);
}

export async function createListing(userId, listing) {
  const imageUrl = normalizeImageUrl(listing.imageUrl || '');

  const result = await query(
    `INSERT INTO listings (seller_id, title, description, price, category, item_condition, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [
      userId,
      listing.title.trim(),
      listing.description.trim(),
      listing.price,
      listing.category.trim(),
      listing.itemCondition.trim(),
      imageUrl,
    ]
  );

  return getListingById(result.rows[0].id);
}

export async function updateListing(userId, listingId, listing) {
  const imageUrl = normalizeImageUrl(listing.imageUrl || '');
  const existingListing = await query('SELECT seller_id FROM listings WHERE id = $1', [listingId]);

  if (existingListing.rows.length === 0) {
    throw createError(404, 'Listing not found.');
  }

  if (existingListing.rows[0].seller_id !== userId) {
    throw createError(403, 'You can edit only your own listings.');
  }

  await query(
    `UPDATE listings
     SET title = $1, description = $2, price = $3, category = $4, item_condition = $5, image_url = $6, updated_at = NOW()
     WHERE id = $7`,
    [
      listing.title.trim(),
      listing.description.trim(),
      listing.price,
      listing.category.trim(),
      listing.itemCondition.trim(),
      imageUrl,
      listingId,
    ]
  );

  return getListingById(listingId);
}

export async function deleteListing(userId, userRole, listingId) {
  const existingListing = await query('SELECT seller_id FROM listings WHERE id = $1', [listingId]);

  if (existingListing.rows.length === 0) {
    throw createError(404, 'Listing not found.');
  }

  if (existingListing.rows[0].seller_id !== userId && userRole !== 'admin') {
    throw createError(403, 'You can delete only your own listings.');
  }

  await query('DELETE FROM listings WHERE id = $1', [listingId]);
}
