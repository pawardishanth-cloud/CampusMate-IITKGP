import mongoose from 'mongoose';

const MONGO_URI = 'mongodb://127.0.0.1:27017/campusmate_kgp';

export async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('🔌 Connected to local MongoDB successfully (campusmate_kgp)');
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error);
    process.exit(1);
  }
}
