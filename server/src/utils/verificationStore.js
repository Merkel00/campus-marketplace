// Temporary in-memory store for email verification codes (MVP/Demo only)
// In production, this should be stored in database with expiration TTL

const verificationCodes = new Map();

function generateVerificationCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function storeVerificationCode(email) {
  const normalizedEmail = email.toLowerCase().trim();
  const code = generateVerificationCode();
  const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes

  verificationCodes.set(normalizedEmail, {
    code,
    expiresAt,
  });

  console.log(`Verification code for ${normalizedEmail}: ${code}`);
  console.log('Code expires in 15 minutes.');

  return code;
}

export function getVerificationStatus(email) {
  const normalizedEmail = email.toLowerCase().trim();
  const stored = verificationCodes.get(normalizedEmail);

  if (!stored) {
    return { pending: false };
  }

  if (Date.now() > stored.expiresAt) {
    return { pending: true, expired: true };
  }

  return { pending: true };
}

export function verifyCode(email, code) {
  const normalizedEmail = email.toLowerCase().trim();
  const stored = verificationCodes.get(normalizedEmail);

  if (!stored) {
    return { valid: false, error: 'No verification code found for this email.' };
  }

  if (Date.now() > stored.expiresAt) {
    return { valid: false, error: 'Verification code has expired. Please register again.' };
  }

  if (stored.code !== code.trim()) {
    return { valid: false, error: 'Invalid verification code. Please try again.' };
  }

  verificationCodes.delete(normalizedEmail);
  return { valid: true };
}

export function clearVerificationCode(email) {
  verificationCodes.delete(email.toLowerCase().trim());
}
