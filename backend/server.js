const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const { getPool } = require('./db');
const { handleInquiry, createLimiter } = require('./inquiry');
const compression = require('compression');

const app = express();

const PORT = process.env.PORT || 3001;

// CORS setup
app.use(cors({
  origin: ['http://qresto.in', 'https://qresto.in', 'https://www.qresto.in', 'http://127.0.0.1:5500'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Behind a local reverse proxy, use the visitor's IP for rate limiting
app.set('trust proxy', 'loopback');
app.disable('x-powered-by');
app.use(compression());

// Express body parsers
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// Serve frontend static files from 'public' folder
app.use('/Graphics', express.static(path.join(__dirname, '../public/Graphics'), { maxAge: '7d' }));
// extensions: '/privacy' serves privacy.html
app.use(express.static(path.join(__dirname, '../public'), { extensions: ['html'] }));

// Database connection pool (TLS settings for hosted MySQL are in db.js)
const pool = getPool();

// Keep serving the site even if the database is temporarily down
pool.getConnection((err, connection) => {
  if (err) {
    console.error('Database connection failed:', err.code || err.message);
    return;
  }
  console.log('Connected to database via pool.');
  connection.release();
});

// Allow 5 inquiries per IP every 15 minutes
const allowInquiry = createLimiter({ max: 5, windowMs: 15 * 60 * 1000 });

// POST endpoint to receive inquiry data
app.post('/submit-inquiry', async (req, res) => {
  const result = await handleInquiry({ body: req.body, ip: req.ip, pool, allow: allowInquiry });
  res.status(result.status).json(result.body);
});

// Anything not served above is a real 404 with a page that leads back home.
// The site is one page, so unknown paths must not silently show the home page.
app.use((req, res) => {
  if (req.method === 'GET' || req.method === 'HEAD') {
    return res.status(404).sendFile(path.join(__dirname, '../public/404.html'));
  }
  res.status(404).json({ error: 'Not found' });
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = pool; // if you want to use it in other files
