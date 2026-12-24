import 'dotenv/config';
import app from './app.js';
import connectDB from './config/mongodb.js';

const PORT = process.env.PORT || 5000;

const missing = ['MONGODB_URI', 'JWT_SECRET'].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

try {
  await connectDB();
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
