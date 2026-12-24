const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 8;
// bcrypt ignores everything after 72 bytes.
const MAX_PASSWORD_BYTES = 72;

// Non-strings become '' so query objects such as {"$gt": ""} never reach MongoDB.
export const asText = (value) => (typeof value === 'string' ? value.trim() : '');

export const normalizeEmail = (value) => asText(value).toLowerCase();

export const isEmail = (value) => EMAIL_PATTERN.test(value);

export const passwordProblem = (password) => {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    return 'Password is too long';
  }
  return null;
};
