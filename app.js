const path = require('node:path');
require('dotenv').config({
  path: path.join(__dirname, 'restful-api-app', '.env'),
});

const express = require('express');
const cors = require('cors');

const { connectDB } = require('./restful-api-app/config/db');
const logger = require('./restful-api-app/middlewares/logger');
const { notFound, errorHandler } = require('./restful-api-app/middlewares/errorHandler');

const playerRoutes = require('./restful-api-app/routes/playerRoutes');
const klubRoutes = require('./restful-api-app/routes/klubRoutes');
const posisiRoutes = require('./restful-api-app/routes/posisiRoutes');
const authRoutes = require('./restful-api-app/routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Mendukung satu atau beberapa origin dipisahkan koma pada CORS_ORIGIN
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((item) => item.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// ---------- Middleware global ----------
app.use(logger);
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const cleanOrigin = origin.replace(/\/+$/, '');
    if (allowedOrigins.includes('*') || allowedOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
}));
app.use(express.json());

// Pastikan koneksi MongoDB aktif sebelum mengakses route data/auth
async function ensureDB(req, res, next) {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
}

// ---------- Route dasar ----------
app.get('/', (req, res) => {
  res.json({
    nama: 'Nada Salsabilah',
    npm: '2428240136',
    aplikasi: 'RESTful API Liga Sepak Bola (MongoDB Atlas + JWT)',
    collections: ['users', 'klubs', 'posisis', 'players'],
    endpoints: ['/auth', '/klub', '/posisi', '/players'],
    status: 'running',
  });
});

// ---------- Route per modul ----------
app.use('/auth', ensureDB, authRoutes);
app.use('/klub', ensureDB, klubRoutes);
app.use('/posisi', ensureDB, posisiRoutes);
app.use('/players', ensureDB, playerRoutes);

// ---------- Handler 404 dan error handler (paling bawah) ----------
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server berjalan di http://localhost:${PORT} (MongoDB terhubung)`);
      });
    })
    .catch((err) => {
      console.error('Gagal terhubung ke MongoDB:', err.message);
      process.exit(1);
    });
}

module.exports = app;
