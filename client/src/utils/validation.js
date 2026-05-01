export function validateEmail(email) {
  const trimmed = email.toLowerCase().trim();
  if (!trimmed.endsWith('@astanait.edu.kz')) {
    return 'Only @astanait.edu.kz email addresses are allowed.';
  }
  return null;
}

export function getPasswordRequirements(password) {
  return {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
  };
}

export function validatePassword(password) {
  const reqs = getPasswordRequirements(password);
  if (!reqs.minLength || !reqs.hasUppercase || !reqs.hasLowercase || !reqs.hasNumber) {
    return 'Password must be at least 8 characters and include uppercase, lowercase, and a number.';
  }
  return null;
}

export function isPasswordValid(password) {
  return !validatePassword(password);
}
