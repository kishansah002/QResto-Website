require('dotenv').config({ path: '../.env' });

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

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

// Express body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files from 'public' folder
app.use(express.static(path.join(__dirname, '../public')));

// Database connection pool
const pool = mysql.createPool({
  connectionLimit: 10,  // You can adjust this as per requirement
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME
});

// console.log(DB_HOST);
// console.log(DB_NAME);
// console.log(DB_PASSWORD);
// console.log(DB_USER);

pool.getConnection((err, connection) => {
  if (err) {
    console.error('Database connection failed:', err);
    process.exit(1);
  }
  console.log('Connected to database via pool.');
  connection.release(); // Release after testing connection
});

// POST endpoint to receive inquiry data
app.post('/submit-inquiry', (req, res) => {
  const { cafe_name, email, phone, city, message } = req.body;

  if (!cafe_name || !email || !phone || !city || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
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

// SPA fallback: for any GET request not handled above, serve index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = pool; // if you want to use it in other files
