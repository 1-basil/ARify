import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, maxlength: 60 },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  verifyOtp: { type: String, default: '' },
  verifyOtpExpTime: { type: Number, default: 0 },
  // Set only by scripts/set-admin.js, never from a request.
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isAccountVerified: { type: Boolean, default: false },
  resetOtp: { type: String, default: '' },
  resetOtpExpTime: { type: Number, default: 0 },
});

export default mongoose.model('User', userSchema);
