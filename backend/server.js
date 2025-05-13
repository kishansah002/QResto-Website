const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = 65002;

// Middleware
app.use(cors({
  origin: 'http://qresto.in',  // Replace with your frontend domain
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const db = mysql.createConnection({
  host: 'srv664.hstgr.io',
  user: 'u327747537_qrestoUser',
  password: 'Qrestosql@02',
  database: 'u327747537_qrestodatabase',
  port: 65002
});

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

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
