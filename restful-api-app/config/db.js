const mongoose = require('mongoose');

// Cache koneksi global agar ramah Vercel Serverless (tidak membuka koneksi berulang)
const cache = globalThis.__mongooseCache || { conn: null, promise: null };
globalThis.__mongooseCache = cache;

async function connectDB() {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  const uri = process.env.MONGODB_URI || process.env.DB_URI;
  if (!uri) {
    const err = new Error('MONGODB_URI belum diatur pada environment variable');
    err.status = 500;
    throw err;
  }

  if (uri.includes('<db_username>') || uri.includes('<db_password>')) {
    const err = new Error(
      'MONGODB_URI masih berisi placeholder <db_username> atau <db_password>'
    );
    err.status = 500;
    throw err;
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 10000,
      })
      .then((m) => m)
      .catch((err) => {
        cache.promise = null;
        throw err;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}

module.exports = { connectDB };
