const test = require('node:test');
const assert = require('node:assert/strict');
const { validateInquiry, createLimiter, handleInquiry } = require('../inquiry');
const { buildPoolConfig } = require('../db');

const good = { cafe_name: 'Chai Point', email: 'a@b.in', phone: '9876543210', city: 'Raipur', message: 'Hi' };

const fakePool = (error) => {
  const calls = [];
  return {
    calls,
    promise: () => ({
      query: async (sql, values) => {
        calls.push({ sql, values });
        if (error) throw error;
        return [{ affectedRows: 1 }];
      }
    })
  };
};

test('validation matches the old server rules', () => {
  assert.deepEqual(validateInquiry(good).data, good);
  assert.equal(validateInquiry({ ...good, city: '  ' }).error, 'All fields are required.');
  assert.equal(validateInquiry({ ...good, email: 'nope' }).status, 400);
  assert.equal(validateInquiry({ ...good, phone: '12345' }).status, 400);
  assert.equal(validateInquiry({ ...good, message: 'x'.repeat(1001) }).error, 'One of the fields is too long.');
  assert.equal(validateInquiry(undefined).status, 400);
});

test('a valid inquiry is inserted with trimmed values', async () => {
  const pool = fakePool();
  const r = await handleInquiry({ body: { ...good, cafe_name: ' Chai Point ' }, ip: '1.1.1.1', pool, allow: () => true });
  assert.equal(r.status, 200);
  assert.deepEqual(pool.calls[0].values, ['Chai Point', 'a@b.in', '9876543210', 'Raipur', 'Hi']);
});

test('duplicates get a clear 409, other DB errors a 500', async () => {
  const dup = Object.assign(new Error('dup'), { code: 'ER_DUP_ENTRY', sqlMessage: "Duplicate entry for key 'Email'" });
  const r1 = await handleInquiry({ body: good, ip: 'x', pool: fakePool(dup), allow: () => true });
  assert.equal(r1.status, 409);
  assert.match(r1.body.error, /email/);
  const errors = console.error; console.error = () => {};
  const r2 = await handleInquiry({ body: good, ip: 'x', pool: fakePool(new Error('down')), allow: () => true });
  console.error = errors;
  assert.equal(r2.status, 500);
});

test('limiter allows 5 per IP per window', () => {
  const allow = createLimiter({ max: 5, windowMs: 1000 });
  for (let i = 0; i < 5; i += 1) assert.equal(allow('ip', 0), true);
  assert.equal(allow('ip', 10), false);
  assert.equal(allow('other', 10), true);
  assert.equal(allow('ip', 1000), true);
});

test('TLS turns on when a CA is given', () => {
  const pem = '-----BEGIN CERTIFICATE-----\nX\n-----END CERTIFICATE-----';
  assert.equal(buildPoolConfig({ DB_HOST: 'h' }).ssl, undefined);
  assert.deepEqual(buildPoolConfig({ DB_SSL_CA: pem.replace(/\n/g, '\\n') }).ssl, { ca: pem, rejectUnauthorized: true });
  assert.equal(buildPoolConfig({ DB_SSL_CA: Buffer.from(pem).toString('base64') }).ssl.ca, pem);
  assert.equal(buildPoolConfig({ DB_PORT: '25060' }).port, 25060);
});
