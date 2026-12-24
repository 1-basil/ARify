import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { normalizeEmail } from '../utils/validation.js';

const WINDOW_MS = 15 * 60 * 1000;

const limiter = (options) =>
  rateLimit({
    windowMs: WINDOW_MS,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
    ...options,
  });

const byIp = (req) => ipKeyGenerator(req.ip);

// Requests arrive through Vercel's proxy, so many users can share one IP.
// Limits that protect an account are therefore keyed by the account.
const byEmail = (req) => normalizeEmail(req.body?.email) || byIp(req);

export const loginLimiter = limiter({ limit: 10, keyGenerator: byEmail, skipSuccessfulRequests: true });
export const signupLimiter = limiter({ limit: 50, keyGenerator: byIp });
export const sendOtpLimiter = limiter({ limit: 5, keyGenerator: byEmail });
export const resetLimiter = limiter({ limit: 5, keyGenerator: byEmail });
export const accountLimiter = limiter({ limit: 5, keyGenerator: (req) => String(req.userId) });
export const uploadLimiter = limiter({ limit: 20, keyGenerator: (req) => String(req.userId) });
