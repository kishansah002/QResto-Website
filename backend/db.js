const fs = require('fs');
const mysql = require('mysql2');

/**
 * MySQL pool for the contact form. Hosted MySQL (Aiven, Oracle HeatWave) needs TLS with
 * the provider's CA certificate, given as one of:
 *   DB_SSL_CA_PATH  path to the .pem file (simplest on a VM)
 *   DB_SSL_CA       the PEM text, or the PEM base64-encoded (for Vercel)
 *   DB_SSL=true     TLS with the system CA list
 * With none set, the connection is plain, as with MySQL on the same machine.
 */
const readCa = (env) => {
  if (env.DB_SSL_CA_PATH) return fs.readFileSync(env.DB_SSL_CA_PATH, 'utf8');
  const raw = (env.DB_SSL_CA || '').trim();
  if (!raw) return null;
  if (raw.includes('BEGIN CERTIFICATE')) return raw.replace(/\\n/g, '\n');
  return Buffer.from(raw, 'base64').toString('utf8');
};

const buildPoolConfig = (env = process.env) => {
  const ca = readCa(env);
  let ssl;
  if (ca) ssl = { ca, rejectUnauthorized: true };
  else if (env.DB_SSL === 'true') ssl = { rejectUnauthorized: true };

  const serverless = Boolean(env.VERCEL || env.AWS_LAMBDA_FUNCTION_NAME);
  return {
    host: env.DB_HOST,
    port: Number(env.DB_PORT) || 3306,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    ssl,
    // Free hosted MySQL plans allow few connections; each serverless instance keeps one or two
    connectionLimit: Number(env.DB_CONNECTION_LIMIT) || (serverless ? 2 : 10),
    maxIdle: serverless ? 1 : 10,
    idleTimeout: 60000,
    connectTimeout: 10000
  };
};

let pool = null;
const getPool = () => {
  if (!pool) pool = mysql.createPool(buildPoolConfig());
  return pool;
};

module.exports = { getPool, buildPoolConfig };
