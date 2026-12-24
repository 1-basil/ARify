import express from 'express';
import {
  isAuthenticated,
  login,
  logout,
  passwordReset,
  register,
  sendPasswordResetOtp,
  sendVerifyOtp,
  verifyEmail,
} from '../controller/authController.js';
import {
  accountLimiter,
  loginLimiter,
  resetLimiter,
  sendOtpLimiter,
  signupLimiter,
} from '../middleware/rateLimiters.js';
import userAuth from '../middleware/userAuth.js';

const authRouter = express.Router();

authRouter.post('/signup', signupLimiter, register);
authRouter.post('/login', loginLimiter, login);
authRouter.post('/logout', logout);
authRouter.post('/is-auth', userAuth, isAuthenticated);
authRouter.post('/send-verify-otp', userAuth, accountLimiter, sendVerifyOtp);
authRouter.post('/verify-account', userAuth, accountLimiter, verifyEmail);
authRouter.post('/send-pass-reset-otp', sendOtpLimiter, sendPasswordResetOtp);
authRouter.post('/reset-password', resetLimiter, passwordReset);

export default authRouter;
