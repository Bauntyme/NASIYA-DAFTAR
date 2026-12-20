import assert from 'node:assert/strict';
import test from 'node:test';
import { parseReport, renderReport, shopReport } from '../src/bot/shopReport.js';
import { handleReportCallback } from '../src/bot/telegramBot.js';
import { pool } from '../src/config/db.js';

const shop = { id: 7, shop_name: 'A & B' };
const rows = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1, full_name: 'Ali <' + i + '>\nTest', balance: '135000',
  due: '2026-03-11T21:00:00Z', late: i < 2,
}));

test('Table totals include all pages, preserve Tashkent date and escape names', () => {
  const result = renderReport(shop, rows);
  assert.match(result.text, /A &amp; B/);
  assert.match(result.text, /Ali &lt;0&gt; Te…/);
  assert.match(result.text, /1 620 000 so‘m/);
  assert.match(result.text, /12\.03!/);
  assert.match(result.text, /1 \/ 3 sahifa/);
  const buttons = result.reply_markup.inline_keyboard.flat();
  assert.equal(buttons[0].text, 'Ali <0> Test  ›');
  const next = parseReport(buttons.find(b => b.text.includes('Keyingi')).callback_data);
  assert.equal(next.page, 1);
  assert.equal(next.shop, 7);
  assert.equal(parseReport(buttons[0].callback_data).customer, 1);
  assert.match(renderReport(shop, rows, { page: 99 }).text, /3 \/ 3/);
  assert.match(renderReport(shop, []).text, /faol qarz yo‘q/);
  assert.equal(parseReport('nd:7:0:-1:1:0'), null);
});

test('Callback editing is private and checks shop ownership', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push([url.split('/').pop(), JSON.parse(options.body)]);
    return { ok: true, json: async () => ({ ok: true }) };
  });
  const sql = t.mock.method(pool, 'query', async (_, params) => ({
    rows: params.length === 1 ? [shop] : rows,
  }));
  const query = { id: 'abc', data: 'nd:7:0:1:0:0', from: { id: 42 },
    message: { chat: { type: 'private', id: 42 }, message_id: 19 } };
  await handleReportCallback(query);
  assert.equal(calls[0][0], 'answerCallbackQuery');
  assert.equal(calls[1][0], 'editMessageText');
  assert.equal(calls[1][1].message_id, 19);
  assert.match(calls[1][1].text, /2 \/ 3/);
  query.from.id = 43;
  await handleReportCallback(query);
  assert.equal(calls.length, 3);
  assert.equal(sql.mock.callCount(), 2);
  assert.equal((await shopReport(42, { shop: 9 })).text, 'Do‘konni tanlang');
  assert.equal(sql.mock.callCount(), 3);
});
