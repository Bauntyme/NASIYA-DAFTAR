import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/app.js';
import { startTelegramBot, stopTelegramBot } from '../src/bot/telegramBot.js';
import { pool } from '../src/config/db.js';
import { createRateLimiter } from '../src/middlewares/rateLimitMiddleware.js';
import {
  calcRemaining,
  computeDebtStatus,
  escapeHtml,
  formatMoney,
  isSixDigitCode,
  isValidEmail,
  isValidPhone,
  normalizeEmail,
  normalizePhone,
  parsePositiveId,
  parseSomAmount,
} from '../src/utils/format.js';

test('normalizePhone va isValidPhone O‘zbekiston raqamlarini to‘g‘ri tekshiradi', () => {
  assert.equal(normalizePhone('901234567'), '+998901234567');
  assert.equal(normalizePhone('+998 90 123 45 67'), '+998901234567');
  assert.equal(isValidPhone('+998901234567'), true);
  assert.equal(isValidPhone('998901234567'), false);
  assert.equal(isValidPhone('+12345'), false);
});

test('isValidEmail, isSixDigitCode, parsePositiveId va parseSomAmount to‘g‘ri ishlaydi', () => {
  assert.equal(normalizeEmail(' Ali@Gmail.COM '), 'ali@gmail.com');
  assert.equal(isValidEmail('baraka@nasiya.uz'), true);
  assert.equal(isValidEmail('xato email@gmail.com'), false);
  assert.equal(isSixDigitCode('123456'), true);
  assert.equal(isSixDigitCode('12ab56'), false);
  assert.equal(parsePositiveId('15'), 15);
  assert.equal(parsePositiveId('0'), null);
  assert.equal(parsePositiveId('abc'), null);
  assert.equal(parseSomAmount('150 000'), 150000);
  assert.equal(parseSomAmount('25,500'), 25500);
  assert.equal(parseSomAmount('', 0), 0);
});

test('computeDebtStatus, calcRemaining, formatMoney va escapeHtml aniq ishlaydi', () => {
  assert.equal(computeDebtStatus(100000, 0), 'unpaid');
  assert.equal(computeDebtStatus(100000, 40000), 'partial');
  assert.equal(computeDebtStatus(100000, 100000), 'paid');
  assert.equal(calcRemaining(100000, 40000), 60000);
  assert.equal(calcRemaining(100000, 120000), 0);
  assert.equal(formatMoney(1250000), '1 250 000');
  assert.equal(escapeHtml('<script>"Ali"</script>'), '&lt;script&gt;&quot;Ali&quot;&lt;/script&gt;');
});

test('createRateLimiter limitdan oshganda 429 qaytaradi', () => {
  const limiter = createRateLimiter({ windowMs: 60000, max: 2 });
  const makeReq = () => ({ headers: {}, ip: '127.0.0.99' });
  const makeRes = () => ({ headers: {}, setHeader(k, v) { this.headers[k] = v; } });

  const errors = [];
  for (let i = 0; i < 3; i += 1) {
    limiter(makeReq(), makeRes(), (err) => {
      if (err) errors.push(err);
    });
  }

  assert.equal(errors.length, 1);
  assert.equal(errors[0].statusCode, 429);
});

test('Express API xavfsizlik sarlavhalari, himoyalangan route va xatolarni to‘g‘ri qaytaradi', async () => {
  const server = app.listen(0);
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}/api`;

  try {
    assert.equal(typeof startTelegramBot, 'function');
    assert.equal(typeof stopTelegramBot, 'function');

    const rootRes = await fetch(base);
    assert.equal(rootRes.status, 200);
    assert.equal(rootRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(rootRes.headers.get('x-frame-options'), 'DENY');
    assert.equal(rootRes.headers.get('x-powered-by'), null);

    const healthRes = await fetch(`${base}/health`);
    const healthData = await healthRes.json();
    assert.ok(healthRes.status === 200 || healthRes.status === 503);
    assert.equal(healthData.service, 'nasiya-daftar-api');

    const customersRes = await fetch(`${base}/customers`);
    assert.equal(customersRes.status, 401);

    const debtsRes = await fetch(`${base}/debts`, { method: 'POST' });
    assert.equal(debtsRes.status, 401);

    const adminRes = await fetch(`${base}/admin/overview`);
    assert.equal(adminRes.status, 401);

    const badJsonRes = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    });
    assert.equal(badJsonRes.status, 400);

    const missingRes = await fetch(`${base}/bunday-route-yoq`);
    assert.equal(missingRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await pool.end().catch(() => {});
  }
});
