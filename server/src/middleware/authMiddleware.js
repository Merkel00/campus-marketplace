import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { createError } from '../utils/appError.js';

export function requireAuth(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(createError(401, 'Authentication required.'));
  }

  const token = authHeader.split(' ')[1];

  try {
    req.user = jwt.verify(token, env.jwtSecret);
    next();
  } catch (_error) {
    next(createError(401, 'Invalid or expired token.'));
  }
}
