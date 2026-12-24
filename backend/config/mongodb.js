import mongoose from 'mongoose';

const connectDB = async () => {
  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
  });

  // dbName is an option, not appended to the URI, so Atlas query strings keep working.
  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.MONGODB_DB || 'authentication',
    serverSelectionTimeoutMS: 10_000,
  });
  console.log('MongoDB connected successfully');
};

export default connectDB;
