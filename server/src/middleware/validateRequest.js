import { createError } from '../utils/appError.js';

export function requireFields(fields) {
  return (req, _res, next) => {
    const missingFields = fields.filter((field) => {
      const value = req.body[field];
      return value === undefined || value === null || String(value).trim() === '';
    });

    if (missingFields.length > 0) {
      return next(createError(400, `Missing required fields: ${missingFields.join(', ')}`));
    }

    next();
  };
}
