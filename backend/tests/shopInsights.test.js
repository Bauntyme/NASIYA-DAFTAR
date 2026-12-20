import assert from 'node:assert/strict';
import test from 'node:test';
import { pool } from '../src/config/db.js';
import { shopInsights } from '../src/services/shopInsights.js';

test('Invalid dates and page numbers are rejected before querying', async t => {
  const query = t.mock.method(pool, 'query', async () => ({ rows: [] }));
  for (const params of [{}, { year: '23' }, { day: '2026-02-29' },
    { day: '2026-03-01', page: '-1' }, { year: ['2026'] }]) {
    await assert.rejects(shopInsights(3, params), { statusCode: 400 });
  }
  assert.equal(query.mock.callCount(), 0);
});

test('Reports use the signed-in owner, even when another ID is supplied', async t => {
  const query = t.mock.method(pool, 'query', async () => ({ rows: [{ days: null, items: null }] }));
  const day = '2028-02-29';
  assert.deepEqual(await shopInsights(3, { ownerId: 9, day, page: '2' }), { days: [], items: [] });
  await shopInsights(3, { ownerId: 9, year: '2026' });
  assert.deepEqual(query.mock.calls[0].arguments[1], [3, day, 2]);
  assert.deepEqual(query.mock.calls[1].arguments[1], [3, '2026-01-01']);
});
