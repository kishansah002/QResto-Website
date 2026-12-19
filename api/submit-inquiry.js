// Vercel function for the contact form. vercel.json maps POST /submit-inquiry here,
// so the page's fetch('/submit-inquiry') works unchanged. On a VM, server.js serves it.
const { getPool } = require('../backend/db');
const { handleInquiry, createLimiter } = require('../backend/inquiry');

const allow = createLimiter();

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const result = await handleInquiry({
    body: req.body,
    ip: forwarded || req.socket?.remoteAddress,
    pool: getPool(),
    allow
  });
  res.status(result.status).json(result.body);
};
