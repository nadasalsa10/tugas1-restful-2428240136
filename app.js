const path = require('node:path');
require('dotenv').config({
  path: path.join(__dirname, 'restful-api-app', '.env'),
});

const express = require('express');
const cors = require('cors');

const logger = require('./restful-api-app/middlewares/logger');
const { notFound, errorHandler } = require('./restful-api-app/middlewares/errorHandler');

const playerRoutes = require('./restful-api-app/routes/playerRoutes');
const authRoutes = require('./restful-api-app/routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Mendukung satu atau beberapa origin dipisahkan koma pada CORS_ORIGIN
// (mis. http://localhost:5173,https://2428240136-frontend.vercel.app)
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((item) => item.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// ---------- Middleware global ----------
app.use(logger);
app.use(cors({
  origin(origin, callback) {
    // Izinkan request tanpa Origin (Postman, curl, health check)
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

// ---------- Route dasar ----------
app.get('/', (req, res) => {
  res.send('RESTful API Liga Sepak Bola berjalan!');
});

// ---------- Route per modul ----------
app.use('/auth', authRoutes);
app.use('/players', playerRoutes);

// ---------- Handler 404 dan error handler (paling bawah) ----------
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
}

module.exports = app;
