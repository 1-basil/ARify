import { randomInt } from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import UserModel from '../models/userModel.js';
import transporter from '../config/nodemailer.js';
import { asText, isEmail, normalizeEmail, passwordProblem } from '../utils/validation.js';

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const OTP_MS = 10 * 60 * 1000;
const RESET_SENT = 'If an account uses that email, a reset code is on its way';

const fail = (res, status, message) => res.status(status).json({ success: false, message });

// The frontend reaches the API through its own domain, so the cookie is first-party.
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
});

const startSession = (res, user) => {
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { ...cookieOptions(), maxAge: SESSION_MS });
};

const createOtp = () => ({ otp: String(randomInt(100000, 1000000)), expiresAt: Date.now() + OTP_MS });

const otpProblem = (stored, expiresAt, given) => {
  if (!stored || stored !== given) return 'Invalid OTP';
  if (Date.now() > expiresAt) return 'OTP expired';
  return null;
};

const sendMail = (to, subject, text) =>
  transporter.sendMail({ from: process.env.SMTP_EMAIL, to, subject, text });

export const register = async (req, res) => {
  const username = asText(req.body?.username);
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;

  if (!username || !email || !password) return fail(res, 400, 'All fields are required');
  if (!isEmail(email)) return fail(res, 400, 'Please enter a valid email address');
  const problem = passwordProblem(password);
  if (problem) return fail(res, 400, problem);

  let user;
  try {
    user = await UserModel.create({ username, email, password: await bcrypt.hash(password, 10) });
  } catch (error) {
    if (error.code !== 11000) throw error;
    const taken = error.keyPattern?.username ? 'That username is already taken' : 'User already exists';
    return fail(res, 409, taken);
  }

  startSession(res, user);
  res.status(201).json({ success: true, message: 'Account created successfully' });

  // Sent after the response: signup must not wait for, or fail with, the mail server.
  sendMail(email, 'Welcome to ARify', `Hello ${username},\n\nThank you for registering with ARify!`).catch(
    (error) => console.error('Welcome email failed:', error.message),
  );
};

export const login = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const password = req.body?.password;
  if (!email || typeof password !== 'string' || !password) {
    return fail(res, 400, 'All fields are required');
  }

  const user = await UserModel.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return fail(res, 401, 'Invalid email or password');
  }

  startSession(res, user);
  return res.json({ success: true, message: 'Login successful' });
};

export const logout = (req, res) => {
  res.clearCookie('token', cookieOptions());
  return res.json({ success: true, message: 'Logout successful' });
};

export const isAuthenticated = (req, res) => res.json({ success: true });

export const sendVerifyOtp = async (req, res) => {
  const user = await UserModel.findById(req.userId);
  if (!user) return fail(res, 404, 'User not found');
  if (user.isAccountVerified) return fail(res, 400, 'Account already verified');

  const { otp, expiresAt } = createOtp();
  user.verifyOtp = otp;
  user.verifyOtpExpTime = expiresAt;
  await user.save();

  try {
    await sendMail(
      user.email,
      'Your ARify verification code',
      `Hello ${user.username},\n\nYour account verification code is: ${otp}\nIt is valid for 10 minutes.`,
    );
  } catch (error) {
    console.error('Verification email failed:', error.message);
    return fail(res, 502, 'Could not send the verification email');
  }
  return res.json({ success: true, message: 'OTP sent successfully' });
};

export const verifyEmail = async (req, res) => {
  const otp = asText(req.body?.otp);
  if (!otp) return fail(res, 400, 'OTP is required');

  const user = await UserModel.findById(req.userId);
  if (!user) return fail(res, 404, 'User not found');
  const problem = otpProblem(user.verifyOtp, user.verifyOtpExpTime, otp);
  if (problem) return fail(res, 400, problem);

  user.isAccountVerified = true;
  user.verifyOtp = '';
  user.verifyOtpExpTime = 0;
  await user.save();
  return res.json({ success: true, message: 'Email verified successfully' });
};

export const sendPasswordResetOtp = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  if (!isEmail(email)) return fail(res, 400, 'Please enter a valid email address');

  const user = await UserModel.findOne({ email });
  if (user) {
    const { otp, expiresAt } = createOtp();
    user.resetOtp = otp;
    user.resetOtpExpTime = expiresAt;
    await user.save();

    // Not awaited, so response time and status don't reveal whether the account exists.
    sendMail(
      user.email,
      'Your ARify password reset code',
      `Hello ${user.username},\n\nYour password reset code is: ${otp}\nIt is valid for 10 minutes.`,
    ).catch((error) => console.error('Password reset email failed:', error.message));
  }
  return res.json({ success: true, message: RESET_SENT });
};

export const passwordReset = async (req, res) => {
  const email = normalizeEmail(req.body?.email);
  const otp = asText(req.body?.otp);
  const { newPassword } = req.body ?? {};
  if (!email || !otp || !newPassword) return fail(res, 400, 'All fields are required');
  const weak = passwordProblem(newPassword);
  if (weak) return fail(res, 400, weak);

  const user = await UserModel.findOne({ email });
  const problem = otpProblem(user?.resetOtp, user?.resetOtpExpTime, otp);
  if (problem) return fail(res, 400, problem);

  user.password = await bcrypt.hash(newPassword, 10);
  user.resetOtp = '';
  user.resetOtpExpTime = 0;
  await user.save();
  return res.json({ success: true, message: 'Password reset successful' });
};
