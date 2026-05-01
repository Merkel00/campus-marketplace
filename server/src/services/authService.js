import bcrypt from 'bcryptjs';
import { query } from '../db/query.js';
import { createError } from '../utils/appError.js';
import { generateToken } from '../utils/jwt.js';
import { getVerificationStatus, storeVerificationCode, verifyCode } from '../utils/verificationStore.js';

function mapUser(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };
}

function validateEmail(email) {
  const normalizedEmail = email.toLowerCase().trim();
  if (!normalizedEmail.endsWith('@astanait.edu.kz')) {
    throw createError(400, 'Only @astanait.edu.kz email addresses are allowed.');
  }
  return normalizedEmail;
}

function validatePassword(password) {
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    throw createError(400, 'Password must be at least 8 characters and include uppercase, lowercase, and a number.');
  }
}

export async function registerUser({ fullName, email, password }) {
  validateEmail(email);
  validatePassword(password);
  
  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);

  if (existingUser.rows.length > 0) {
    const verificationStatus = getVerificationStatus(normalizedEmail);

    if (verificationStatus.pending) {
      storeVerificationCode(normalizedEmail);
      return {
        email: normalizedEmail,
        fullName: fullName.trim(),
        message: 'A new verification code was generated. Please verify your email.',
      };
    }

    throw createError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const userResult = await query(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, full_name, email, role, created_at`,
    [fullName.trim(), normalizedEmail, passwordHash, 'user']
  );

  const user = userResult.rows[0];

  await query(
    `INSERT INTO profiles (user_id, bio, phone, faculty)
     VALUES ($1, '', '', '')`,
    [user.id]
  );

  storeVerificationCode(normalizedEmail);

  return {
    email: normalizedEmail,
    fullName: user.full_name,
    message: 'Registration successful. Please verify your email.',
  };
}

export async function verifyEmailCode(email, code) {
  const normalizedEmail = email.toLowerCase().trim();
  const result = verifyCode(normalizedEmail, code);

  if (!result.valid) {
    throw createError(400, result.error);
  }

  return { message: 'Email verified successfully. You can now login.' };
}

export async function loginUser({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const result = await query(
    `SELECT id, full_name, email, password_hash, role, created_at
     FROM users
     WHERE email = $1`,
    [normalizedEmail]
  );

  const user = result.rows[0];

  if (!user) {
    throw createError(401, 'Invalid email or password.');
  }

  const verificationStatus = getVerificationStatus(normalizedEmail);

  if (verificationStatus.pending) {
    if (verificationStatus.expired) {
      throw createError(403, 'Your verification code expired. Please register again to get a new code.');
    }

    throw createError(403, 'Please verify your email before logging in.');
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatches) {
    throw createError(401, 'Invalid email or password.');
  }

  return {
    token: generateToken(user),
    user: mapUser(user),
  };
}

export async function getCurrentUser(userId) {
  const result = await query(
    `SELECT id, full_name, email, role, created_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  const user = result.rows[0];

  if (!user) {
    throw createError(404, 'User not found.');
  }

  return mapUser(user);
}
