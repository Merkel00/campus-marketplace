import { query } from '../db/query.js';
import { createError } from '../utils/appError.js';

function mapProfile(row) {
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    bio: row.bio || '',
    phone: row.phone || '',
    faculty: row.faculty || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getProfileByUserId(userId) {
  const result = await query(
    `SELECT p.id, p.user_id, p.bio, p.phone, p.faculty, p.created_at, p.updated_at,
            u.full_name, u.email, u.role
     FROM profiles p
     INNER JOIN users u ON u.id = p.user_id
     WHERE p.user_id = $1`,
    [userId]
  );

  if (result.rows.length === 0) {
    throw createError(404, 'Profile not found.');
  }

  return mapProfile(result.rows[0]);
}

export async function updateProfileByUserId(userId, { fullName, bio, phone, faculty }) {
  await query('UPDATE users SET full_name = $1 WHERE id = $2', [fullName.trim(), userId]);

  const result = await query(
    `UPDATE profiles
     SET bio = $1, phone = $2, faculty = $3, updated_at = NOW()
     WHERE user_id = $4
     RETURNING id, user_id, bio, phone, faculty, created_at, updated_at`,
    [bio?.trim() || '', phone?.trim() || '', faculty?.trim() || '', userId]
  );

  if (result.rows.length === 0) {
    throw createError(404, 'Profile not found.');
  }

  return getProfileByUserId(userId);
}
