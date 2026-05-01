import { query } from '../db/query.js';
import { createError } from '../utils/appError.js';

function mapMessage(row) {
  return {
    id: row.id,
    listingId: row.listing_id,
    senderId: row.sender_id,
    receiverId: row.receiver_id,
    senderName: row.sender_name,
    receiverName: row.receiver_name,
    content: row.content,
    createdAt: row.created_at,
  };
}

export async function getMessagesByListing(listingId, userId) {
  const listingResult = await query('SELECT seller_id FROM listings WHERE id = $1', [listingId]);

  if (listingResult.rows.length === 0) {
    throw createError(404, 'Listing not found.');
  }

  const sellerId = listingResult.rows[0].seller_id;
  const values = [listingId];
  let participantClause = '';

  if (sellerId !== userId) {
    values.push(userId);
    participantClause = `AND (m.sender_id = $2 OR m.receiver_id = $2)`;
  }

  const result = await query(
    `SELECT m.id, m.listing_id, m.sender_id, m.receiver_id, m.content, m.created_at,
            sender.full_name AS sender_name,
            receiver.full_name AS receiver_name
     FROM messages m
     INNER JOIN users sender ON sender.id = m.sender_id
     INNER JOIN users receiver ON receiver.id = m.receiver_id
     WHERE m.listing_id = $1
     ${participantClause}
     ORDER BY m.created_at ASC`,
    values
  );

  return result.rows.map(mapMessage);
}

export async function sendMessage({ listingId, senderId, content, receiverId }) {
  const listingResult = await query('SELECT id, seller_id FROM listings WHERE id = $1', [listingId]);

  if (listingResult.rows.length === 0) {
    throw createError(404, 'Listing not found.');
  }

  const listing = listingResult.rows[0];
  let resolvedReceiverId = listing.seller_id;

  if (listing.seller_id === senderId) {
    if (receiverId) {
      resolvedReceiverId = Number(receiverId);
    } else {
      const recentBuyerResult = await query(
        `SELECT sender_id, receiver_id
         FROM messages
         WHERE listing_id = $1
         ORDER BY created_at DESC
         LIMIT 1`,
        [listingId]
      );

      if (recentBuyerResult.rows.length === 0) {
        throw createError(400, 'A seller can reply after a buyer starts the conversation.');
      }

      const recentMessage = recentBuyerResult.rows[0];
      resolvedReceiverId = recentMessage.sender_id === senderId ? recentMessage.receiver_id : recentMessage.sender_id;
    }
  }

  if (resolvedReceiverId === senderId) {
    throw createError(400, 'You cannot send a message to yourself.');
  }

  const result = await query(
    `INSERT INTO messages (listing_id, sender_id, receiver_id, content)
     VALUES ($1, $2, $3, $4)
     RETURNING id, listing_id, sender_id, receiver_id, content, created_at`,
    [listing.id, senderId, resolvedReceiverId, content.trim()]
  );

  const message = result.rows[0];
  const usersResult = await query('SELECT id, full_name FROM users WHERE id = ANY($1::int[])', [
    [message.sender_id, message.receiver_id],
  ]);

  const userMap = new Map(usersResult.rows.map((row) => [row.id, row.full_name]));

  return mapMessage({
    ...message,
    sender_name: userMap.get(message.sender_id),
    receiver_name: userMap.get(message.receiver_id),
  });
}
