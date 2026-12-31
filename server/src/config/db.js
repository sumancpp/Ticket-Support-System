const mongoose = require('mongoose');
const env = require('./env');

/**
 * Connect to MongoDB using the configured MONGO_URI.
 * Exits the process on initial connection failure so the app fails fast.
 */
async function connectDB() {
  try {
    const conn = await mongoose.connect(env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
}

/**
 * Gracefully close the active MongoDB connection.
 */
async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = {
  connectDB,
  disconnectDB,
};
