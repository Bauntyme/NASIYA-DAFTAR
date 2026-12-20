import { parseReport, shopReport } from './shopReport.js';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { clearUserCache } from '../middlewares/authMiddleware.js';
import { registerBotCommands, sendTelegramMessage, telegramCall } from '../services/telegramService.js';
import { calcRemaining, formatMoney } from '../utils/format.js';

let isRunning = false;
let lastUpdateId = 0;
let activePollController = null;

function buildHelpMessage() {
  return [
    'Nasiya Daftar bot buyruqlari:',
    '',
    '/qarzdorlar — qarzdorlar jadvali. Xaridlar uchun mijoz ismini bosing',
    '/qarzim — mijoz uchun do‘konlardagi joriy qarzlar',
    '/help — yordam va buyruqlar',
    '',
    'Hisobingizni ulash uchun saytdagi kabinetdan "Telegramga ulash" tugmasini bosing.',
  ].join('\n');
}

async function handleStart(chatId, code) {
  if (!code) {
    await sendTelegramMessage(
      chatId,
      [
        'Assalomu alaykum! Nasiya Daftar botiga xush kelibsiz.',
        '',
        buildHelpMessage(),
      ].join('\n')
    );
    return;
  }

  if (code.startsWith('u_')) {
    const { rows } = await pool.query(
      `UPDATE users
       SET telegram_chat_id = $1, updated_at = NOW()
       WHERE telegram_link_code = $2
       RETURNING id, name, shop_name, role, phone`,
      [String(chatId), code]
    );

    const user = rows[0];
    if (!user) {
      await sendTelegramMessage(chatId, 'Ulanish kodi topilmadi yoki eskirgan.');
      return;
    }

    clearUserCache(user.id);

    if (user.role === 'customer') {
      await Promise.all([
        pool.query(
          'UPDATE customers SET telegram_chat_id = $1, updated_at = NOW() WHERE phone = $2 AND telegram_chat_id IS NULL',
          [String(chatId), user.phone]
        ),
        sendTelegramMessage(
          chatId,
          `Salom, ${user.name}! Mijoz akkauntingiz Telegramga ulandi.\nQarzlaringizni ko‘rish uchun /qarzim buyrug‘ini yuboring.`
        ),
      ]);
      return;
    }

    await sendTelegramMessage(
      chatId,
      `Salom, ${user.name}! "${user.shop_name}" do‘koni Telegramga ulandi.\nFaol qarzlarni ko‘rish uchun /qarzdorlar buyrug‘ini yuboring.`
    );
    return;
  }

  if (code.startsWith('c_')) {
    const { rows } = await pool.query(
      `UPDATE customers
       SET telegram_chat_id = $1, updated_at = NOW()
       WHERE telegram_link_code = $2
       RETURNING full_name`,
      [String(chatId), code]
    );

    const customer = rows[0];
    if (!customer) {
      await sendTelegramMessage(chatId, 'Mijoz ulanish kodi topilmadi.');
      return;
    }

    await sendTelegramMessage(
      chatId,
      `Assalomu alaykum, ${customer.full_name}! Telegramingiz nasiya eslatmalari uchun muvaffaqiyatli ulandi.\nQarzlaringizni tekshirish uchun /qarzim deb yozing.`
    );
    return;
  }

  await sendTelegramMessage(chatId, 'Noto‘g‘ri ulanish kodi.');
}

async function handleShopDebts(chatId, state, messageId) {
  try {
    const report = await shopReport(chatId, state);
    const result = await telegramCall(messageId ? 'editMessageText' : 'sendMessage', {
      chat_id: chatId, message_id: messageId, ...report,
    });
    if (!result.sent && !result.reason.includes('message is not modified')) {
      throw new Error('Report delivery failed');
    }
  } catch {
    await sendTelegramMessage(chatId, 'Jadvalni ochib bo‘lmadi. /qarzdorlar buyrug‘ini qayta yuboring.');
  }
}

export async function handleReportCallback(query) {
  const chat = query.message?.chat;
  const state = parseReport(query.data);
  const valid = state && chat?.type === 'private' && query.from?.id === chat.id && query.message.message_id;
  const ack = telegramCall('answerCallbackQuery', {
    callback_query_id: query.id,
    text: valid ? undefined : 'Botga shaxsiy xabar orqali /qarzdorlar deb yozing.',
  }).catch(() => {});
  if (valid) await handleShopDebts(chat.id, state, query.message.message_id);
  await ack;
}

async function handleMyDebts(chatId) {
  const { rows: debts } = await pool.query(
    `SELECT d.title, d.amount, d.paid_amount, d.due_date, u.shop_name
     FROM debts d
     JOIN customers c ON c.id = d.customer_id
     JOIN users u ON u.id = d.owner_id
     WHERE (
       c.telegram_chat_id = $1
       OR c.phone IN (SELECT phone FROM users WHERE telegram_chat_id = $1 AND role = 'customer')
     )
     AND d.status <> 'paid'
     ORDER BY d.due_date ASC`,
    [String(chatId)]
  );

  if (debts.length === 0) {
    await sendTelegramMessage(
      chatId,
      'Sizda hozircha to‘lanmagan qarz yo‘q yoki akkauntingiz ulanmagan.'
    );
    return;
  }

  const now = new Date();
  let total = 0;
  const lines = debts.map((debt, index) => {
    const left = calcRemaining(Number(debt.amount), Number(debt.paid_amount));
    total += left;
    const dueDate = new Date(debt.due_date);
    const dueText = dueDate.toLocaleDateString('uz-UZ');
    const overdueTag = dueDate < now ? ' ⚠️ Muddati o‘tgan' : '';
    return `${index + 1}. ${debt.shop_name}: ${debt.title} — ${formatMoney(left)} so‘m (muddat: ${dueText}${overdueTag})`;
  });

  await sendTelegramMessage(
    chatId,
    ['Sizning faol qarzlaringiz:', '', ...lines, '', `Jami qoldiq: ${formatMoney(total)} so‘m`].join('\n')
  );
}

function extractCommand(rawText) {
  const firstWord = String(rawText || '').trim().split(/\s+/)[0] || '';
  return firstWord.split('@')[0].toLowerCase();
}

async function processMessage(message) {
  if (!message?.text || !message?.chat?.id) return;

  const chatId = message.chat.id;
  const text = message.text.trim();
  const command = extractCommand(text);

  if (message.chat.type !== 'private') {
    if (['/start', '/qarzdorlar', '/qarzim'].includes(command)) {
      await sendTelegramMessage(chatId, 'Hisob va qarzlarni faqat bot bilan shaxsiy chatda oching.');
    }
    return;
  }

  if (command === '/start') {
    const parts = text.split(/\s+/).filter(Boolean);
    const code = parts[1] || '';
    await handleStart(chatId, code);
    return;
  }

  if (command === '/qarzdorlar') {
    await handleShopDebts(chatId);
    return;
  }

  if (command === '/qarzim') {
    await handleMyDebts(chatId);
    return;
  }

  if (command === '/help') {
    await sendTelegramMessage(chatId, buildHelpMessage());
    return;
  }

  await sendTelegramMessage(chatId, buildHelpMessage());
}

// Long polling: har 25 soniyada Telegram serveridan yangi xabarlarni kutib oladi
async function pollUpdates() {
  while (isRunning) {
    try {
      activePollController = new AbortController();
      const timeoutTimer = setTimeout(() => activePollController?.abort(), 35000);
      const url = `https://api.telegram.org/bot${env.telegramBotToken}/getUpdates?offset=${lastUpdateId + 1}&timeout=25&allowed_updates=%5B%22message%22%2C%22callback_query%22%5D`;

      let response;
      try {
        response = await fetch(url, { signal: activePollController.signal });
      } finally {
        clearTimeout(timeoutTimer);
      }

      if (response.status === 409) {
        // Render yangilanayotganda eski nusxa bilan to'qnashmaslik uchun biroz kutamiz
        await new Promise((resolve) => setTimeout(resolve, 5000));
        continue;
      }

      const data = await response.json();

      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          lastUpdateId = update.update_id;
          if (update.callback_query) {
            handleReportCallback(update.callback_query).catch(() => console.error('Bot callback error'));
          } else if (update.message) {
            processMessage(update.message).catch((err) => {
              console.error('Bot message error:', err.message);
            });
          }
        }
      }
    } catch (err) {
      if (!isRunning || err.name === 'AbortError') {
        if (!isRunning) break;
        continue;
      }
      console.error('Telegram polling error:', err.message);
      await new Promise((resolve) => setTimeout(resolve, 4000));
    }
  }
}

export function startTelegramBot() {
  if (!env.telegramBotToken) {
    console.log('Telegram bot token topilmadi (bot polling o‘chirilgan)');
    return;
  }
  if (isRunning) return;

  isRunning = true;
  console.log('Telegram bot polling ishga tushdi');
  registerBotCommands().catch((err) => {
    console.error('Telegram commands error:', err.message);
  });
  pollUpdates();
}

export function stopTelegramBot() {
  isRunning = false;
  if (activePollController) {
    activePollController.abort();
    activePollController = null;
  }
}
