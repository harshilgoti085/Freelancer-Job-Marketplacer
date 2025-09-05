const mongoose = require('mongoose');

const MONGO_URL = process.env.MONGODB_URI;

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected to freelancer database');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1); // Stop app if connection fails
  }
};

module.exports = connectDB;
