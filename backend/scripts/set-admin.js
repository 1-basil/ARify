// Usage: npm run set-admin -- you@example.com [--remove]
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/mongodb.js';
import UserModel from '../models/userModel.js';
import { normalizeEmail } from '../utils/validation.js';

const args = process.argv.slice(2);
const role = args.includes('--remove') ? 'user' : 'admin';
const email = normalizeEmail(args.find((arg) => !arg.startsWith('--')));

if (!email) {
  console.error('Usage: npm run set-admin -- you@example.com [--remove]');
  process.exit(1);
}

try {
  await connectDB();
  const user = await UserModel.findOneAndUpdate({ email }, { role });
  if (user) {
    console.log(`${user.username} (joined ${user.createdAt.toISOString()}) now has the role: ${role}`);
  } else {
    console.error('No account uses that email. Sign up on the site first.');
    process.exitCode = 1;
  }
} catch (error) {
  console.error('Could not update the account:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
