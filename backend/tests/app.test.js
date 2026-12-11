import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/app.js';
import {
  calcRemaining,
  computeDebtStatus,
  isValidEmail,
  isValidPhone,
  normalizePhone,
  parsePositiveId,
  parseSomAmount,
} from '../src/utils/format.js';

test('normalizePhone and isValidPhone handle Uzbek numbers', () => {
  assert.equal(normalizePhone('901234567'), '+998901234567');
  assert.equal(normalizePhone('+998 90 123 45 67'), '+998901234567');
  assert.equal(isValidPhone('+998901234567'), true);
  assert.equal(isValidPhone('12345'), false);
});

test('isValidEmail and parsePositiveId validate inputs', () => {
  assert.equal(isValidEmail('baraka@nasiya.uz'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(parsePositiveId('12'), 12);
  assert.equal(parsePositiveId('0'), null);
  assert.equal(parsePositiveId('abc'), null);
  assert.equal(parseSomAmount('150 000'), 150000);
  assert.equal(parseSomAmount('25,500'), 25500);
  assert.equal(parseSomAmount(''), 0);
});

test('computeDebtStatus and calcRemaining compute debt state accurately', () => {
  assert.equal(computeDebtStatus(100000, 0), 'unpaid');
  assert.equal(computeDebtStatus(100000, 40000), 'partial');
  assert.equal(computeDebtStatus(100000, 100000), 'paid');
  assert.equal(calcRemaining(100000, 40000), 60000);
  assert.equal(calcRemaining(100000, 120000), 0);
});

test('Express app returns 200 on health, 401 on protected routes, and 404 on unknown route', async () => {
  const srv = app.listen(0);
  const base = `http://127.0.0.1:${srv.address().port}/api`;

  try {
    const health = await fetch(`${base}/health`);
    assert.equal(health.status, 200);
    const healthBody = await health.json();
    assert.equal(healthBody.status, 'ok');

    const customers = await fetch(`${base}/customers`);
    assert.equal(customers.status, 401);

    const admin = await fetch(`${base}/admin/overview`);
    assert.equal(admin.status, 401);

    const missing = await fetch(`${base}/does-not-exist`);
    assert.equal(missing.status, 404);
  } finally {
    srv.close();
  }
});
