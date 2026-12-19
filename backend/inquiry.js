/**
 * Contact form logic, shared by the Express server (server.js, on a VM) and the
 * Vercel function (api/submit-inquiry.js), so both behave the same.
 */
const FIELD_LIMITS = { cafe_name: 100, email: 100, phone: 16, city: 60, message: 1000 };

/** Returns { error, status } for bad input, or { data } with trimmed fields. */
function validateInquiry(body) {
  const data = {};
  for (const [field, max] of Object.entries(FIELD_LIMITS)) {
    const value = typeof body?.[field] === 'string' ? body[field].trim() : '';
    if (!value) return { status: 400, error: 'All fields are required.' };
    if (value.length > max) return { status: 400, error: 'One of the fields is too long.' };
    data[field] = value;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return { status: 400, error: 'Please enter a valid email address.' };
  }
  if (!/^\d{10}$/.test(data.phone)) {
    return { status: 400, error: 'Please enter a valid 10-digit phone number.' };
  }
  return { data };
}

/** Saves a valid inquiry. Resolves to { status, body } for the HTTP response. */
async function saveInquiry(pool, data) {
  const query = 'INSERT INTO inquiry (CafeName, Email, PhoneNumber, Your_City, Message) VALUES (?, ?, ?, ?, ?)';
  const values = [data.cafe_name, data.email, data.phone, data.city, data.message];
  try {
    await pool.promise().query(query, values);
    return { status: 200, body: { message: 'Inquiry submitted successfully.' } };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      const msg = String(err.sqlMessage || '');
      if (msg.includes('Email')) {
        return { status: 409, body: { error: 'You have already submitted your inquiry with this email.' } };
      }
      if (msg.includes('PhoneNumber')) {
        return { status: 409, body: { error: 'You have already submitted your inquiry with this phone number.' } };
      }
      return { status: 409, body: { error: 'You have already submitted your inquiry.' } };
    }
    console.error('Error inserting data:', err.code || err.message);
    return { status: 500, body: { error: 'Database error.' } };
  }
}

/** Allow `max` inquiries per IP per window. Per process: on Vercel, per instance. */
function createLimiter({ max = 5, windowMs = 15 * 60 * 1000 } = {}) {
  const hits = new Map();
  let windowStart = null;
  return (ip, now = Date.now()) => {
    if (windowStart === null || now - windowStart >= windowMs) {
      hits.clear();
      windowStart = now;
    }
    const count = (hits.get(ip) || 0) + 1;
    hits.set(ip, count);
    return count <= max;
  };
}

async function handleInquiry({ body, ip, pool, allow }) {
  if (!allow(ip || 'unknown')) {
    return { status: 429, body: { error: 'Too many requests. Please try again later.' } };
  }
  const result = validateInquiry(body);
  if (result.error) return { status: result.status, body: { error: result.error } };
  return saveInquiry(pool, result.data);
}

module.exports = { validateInquiry, saveInquiry, createLimiter, handleInquiry, FIELD_LIMITS };
