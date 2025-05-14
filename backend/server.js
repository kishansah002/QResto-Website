require('dotenv').config({ path: '../.env' });

const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// Define global constants for database connection and port from environment variables
const DB_HOST = process.env.DB_HOST;
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: 'http://127.0.0.1:5500' // Allow frontend origin to fix CORS error
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const db = mysql.createConnection({
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME
});
console.log(DB_HOST);
console.log(DB_USER);
console.log(DB_PASSWORD);
console.log(DB_NAME);
db.connect(err => {
  if (err) {
    console.error('Database connection failed:', err);
    process.exit(1);
  }
  console.log('Connected to database.');
});

// POST endpoint to receive inquiry data
app.post('/submit-inquiry', (req, res) => {
  const { cafe_name, email, phone, city, message } = req.body;

  if (!cafe_name || !email || !phone || !city || !message) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  const query = 'INSERT INTO inquiry (CafeName, Email, PhoneNumber, Your_City, Message) VALUES (?, ?, ?, ?, ?)';
  const values = [cafe_name, email, phone, city, message];

  db.query(query, values, (err, results) => {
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

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
