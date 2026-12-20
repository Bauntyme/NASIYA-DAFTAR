import { env } from '../config/env.js';
import { calcRemaining, formatMoney } from '../utils/format.js';

export function buildTelegramLink(linkCode) {
  if (!linkCode || !env.telegramBotUsername) {
    return null;
  }
  const username = env.telegramBotUsername.startsWith('@')
    ? env.telegramBotUsername.slice(1)
    : env.telegramBotUsername;
  return `https://t.me/${username}?start=${linkCode}`;
}

export async function registerBotCommands() {
  if (!env.telegramBotToken) return;

  const url = `https://api.telegram.org/bot${env.telegramBotToken}/setMyCommands`;
  await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      commands: [
        { command: 'start', description: 'Botni ishga tushirish va hisobni ulash' },
        { command: 'qarzdorlar', description: 'Do‘kondagi faol qarzlar (sotuvchi)' },
        { command: 'qarzim', description: 'Mening faol qarzlarim (mijoz)' },
        { command: 'help', description: 'Buyruqlar ro‘yxati va yordam' },
      ],
    }),
  });
}

export async function sendTelegramMessage(chatId, text) {
  if (!env.telegramBotToken) {
    return { sent: false, reason: 'TELEGRAM_BOT_TOKEN sozlanmagan' };
  }
  if (!chatId) {
    return { sent: false, reason: 'Telegram chat ID bog‘lanmagan' };
  }

  return telegramCall('sendMessage', { chat_id: chatId, text });
}

export async function telegramCall(method, body) {
  const response = await fetch(`https://api.telegram.org/bot${env.telegramBotToken}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!response.ok || !data.ok) {
    return {
      sent: false,
      reason: data.description || 'Telegram API xatosi',
    };
  }

  return { sent: true };
}

export function formatReminderMessage({ shopName, customerName, activeDebts }) {
  const now = new Date();
  let totalRemaining = 0;
  for (const item of activeDebts) {
    totalRemaining += calcRemaining(item.amount, item.paidAmount);
  }

  const lines = activeDebts.slice(0, 5).map((item, index) => {
    const left = formatMoney(calcRemaining(item.amount, item.paidAmount));
    const due = new Date(item.dueDate);
    const dateText = due.toLocaleDateString('uz-UZ');
    const overdueMark = due < now ? ' ⚠️ Muddati o‘tgan' : '';
    return `${index + 1}. ${item.title} — ${left} so‘m (muddat: ${dateText}${overdueMark})`;
  });

  return [
    `Assalomu alaykum, ${customerName}!`,
    `"${shopName}" do‘konidan nasiya eslatmasi:`,
    '',
    ...lines,
    '',
    `Jami qolgan qarz: ${formatMoney(totalRemaining)} so‘m.`,
  ].join('\n');
}
