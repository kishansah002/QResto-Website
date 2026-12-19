const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const compression = require('compression');

const app = express();

// Define global constants for database connection and port from environment variables
const DB_HOST = process.env.DB_HOST;
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;
const PORT = process.env.PORT || 3001;

// CORS setup
app.use(cors({
  origin: ['http://qresto.in', 'https://qresto.in', 'http://127.0.0.1:5500'],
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

// Database connection pool
const pool = mysql.createPool({
  connectionLimit: 10,  // You can adjust this as per requirement
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME
});

// Keep serving the site even if the database is temporarily down
pool.getConnection((err, connection) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    return;
  }
  console.log('Connected to database via pool.');
  connection.release();
});

// Allow 5 inquiries per IP every 15 minutes
const WINDOW_MS = 15 * 60 * 1000;
const hits = new Map();
setInterval(() => hits.clear(), WINDOW_MS).unref();

function inquiryLimit(req, res, next) {
  const count = (hits.get(req.ip) || 0) + 1;
  hits.set(req.ip, count);
  if (count > 5) {
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }
  next();
}

const FIELD_LIMITS = { cafe_name: 100, email: 100, phone: 16, city: 60, message: 1000 };

// POST endpoint to receive inquiry data
app.post('/submit-inquiry', inquiryLimit, (req, res) => {
  const data = {};
  for (const [field, max] of Object.entries(FIELD_LIMITS)) {
    const value = typeof req.body?.[field] === 'string' ? req.body[field].trim() : '';
    if (!value) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    if (value.length > max) {
      return res.status(400).json({ error: 'One of the fields is too long.' });
    }
    data[field] = value;
  }

  const { cafe_name, email, phone, city, message } = data;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!/^\d{10}$/.test(phone)) {
    return res.status(400).json({ error: 'Please enter a valid 10-digit phone number.' });
  }

  const query = 'INSERT INTO inquiry (CafeName, Email, PhoneNumber, Your_City, Message) VALUES (?, ?, ?, ?, ?)';
  const values = [cafe_name, email, phone, city, message];

  pool.query(query, values, (err, results) => {
    if (err) {
      console.error('Error inserting data:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        if (err.sqlMessage.includes('Email')) {
          return res.status(409).json({ error: 'You have already submitted your inquiry with this email.' });
        } else if (err.sqlMessage.includes('PhoneNumber')) {
          return res.status(409).json({ error: 'You have already submitted your inquiry with this phone number.' });
        } else {
          return res.status(409).json({ error: 'You have already submitted your inquiry.' });
        }
      }
      return res.status(500).json({ error: 'Database error.' });
    }
    res.json({ message: 'Inquiry submitted successfully.' });
  });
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
