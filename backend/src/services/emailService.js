import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { createError } from '../utils/appError.js';
import { escapeHtml } from '../utils/format.js';

let cachedTransport = null;
let cachedTransportKey = '';

function cleanSecretSpaces(value) {
  return String(value || '').split(' ').join('').trim();
}

function isPublicUrl(url) {
  const value = String(url || '').trim();
  return (
    (value.startsWith('https://') || value.startsWith('http://')) &&
    !value.includes('localhost') &&
    !value.includes('127.0.0.1')
  );
}

function parseFromHeader() {
  const senderEmail = env.smtpUser || 'no-reply@nasiyadaftar.uz';
  const rawFrom = String(env.smtpFrom || '').trim();
  if (!rawFrom) {
    return { name: 'Nasiya Daftar', email: senderEmail, formatted: `Nasiya Daftar <${senderEmail}>` };
  }

  const start = rawFrom.indexOf('<');
  const end = rawFrom.indexOf('>');
  if (start !== -1 && end > start) {
    const name = rawFrom.slice(0, start).trim() || 'Nasiya Daftar';
    const email = rawFrom.slice(start + 1, end).trim() || senderEmail;
    return { name, email, formatted: rawFrom };
  }

  return { name: 'Nasiya Daftar', email: rawFrom, formatted: `Nasiya Daftar <${rawFrom}>` };
}

function buildEmailContent({ name, code, verifyLink }) {
  const textLines = [
    `Assalomu alaykum, ${name}.`,
    '',
    `Nasiya Daftar tizimida ro‘yxatdan o‘tishni yakunlash uchun tasdiqlash kodingiz: ${code}`,
  ];

  if (verifyLink) {
    textLines.push('', `Tasdiqlash sahifasi: ${verifyLink}`);
  }

  textLines.push(
    '',
    'Kod 10 daqiqa davomida amal qiladi. Agar bu so‘rovni siz yubormagan bo‘lsangiz, ushbu xabarga e’tibor bermang.'
  );

  const safeName = escapeHtml(name);
  const safeCode = escapeHtml(code);
  const safeVerifyLink = escapeHtml(verifyLink);

  const linkBlock = verifyLink
    ? `<p style="margin: 16px 0 0; font-size: 13px; color: #52525B;">Yoki havola orqali tasdiqlang: <a href="${safeVerifyLink}" style="color: #15803D; font-weight: 600;">Emailni tasdiqlash</a></p>`
    : '';

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 460px; margin: 0 auto; padding: 24px; color: #18181B; background: #FFFFFF; border: 1px solid #E4E4E7; border-radius: 12px;">
      <p style="margin: 0 0 12px; font-size: 15px; font-weight: 600; color: #18181B;">Assalomu alaykum, ${safeName}</p>
      <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.5; color: #3F3F46;">
        Nasiya Daftar hisobingizni tasdiqlash uchun quyidagi 6 xonali kodni saytga kiriting:
      </p>
      <div style="padding: 14px 18px; background: #F4F4F5; border: 1px solid #E4E4E7; border-radius: 8px; text-align: center; font-family: monospace; font-size: 24px; font-weight: 700; letter-spacing: 4px; color: #0B2219;">
        ${safeCode}
      </div>
      ${linkBlock}
      <p style="margin: 18px 0 0; font-size: 12px; line-height: 1.5; color: #71717A;">
        Kod 10 daqiqa amal qiladi. Agar ro‘yxatdan o‘tmagan bo‘lsangiz, bu xabarni e’tiborsiz qoldiring.
      </p>
    </div>
  `;

  return { text: textLines.join('\n'), html };
}

async function fetchWithTimeout(url, options, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function sendViaWebhook({ toEmail, name, code, verifyLink, subject, text, html }) {
  const isGoogleScript = env.emailWebhookUrl.includes('script.google.com');
  const response = await fetchWithTimeout(env.emailWebhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    redirect: isGoogleScript ? 'manual' : 'follow',
    body: JSON.stringify({
      secret: env.emailWebhookSecret || undefined,
      to: toEmail,
      name,
      code,
      verifyLink: verifyLink || undefined,
      subject,
      text,
      html,
    }),
  });

  // Google Apps Script doPost tugagach 302 redirect qaytaradi — bu xat ketganini bildiradi va 2-chi so'rovni kutmaydi
  if (isGoogleScript && response.status >= 300 && response.status < 400) {
    return;
  }

  const bodyText = await response.text().catch(() => '');
  if (!response.ok || bodyText.trim().startsWith('<')) {
    throw createError(
      `Email webhook xatoligi (${response.status}): ${bodyText.slice(0, 120) || 'yuborilmadi'}`,
      502
    );
  }
}

async function sendViaBrevo({ toEmail, name, subject, text, html }) {
  const from = parseFromHeader();
  const response = await fetchWithTimeout('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': env.brevoApiKey,
    },
    body: JSON.stringify({
      sender: { name: from.name, email: from.email },
      to: [{ email: toEmail, name }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw createError(`Brevo orqali email yuborilmadi: ${data.message || response.status}`, 502);
  }
}

async function sendViaResend({ toEmail, subject, text, html }) {
  const from = parseFromHeader();
  const fromAddress = env.smtpFrom ? from.formatted : 'Nasiya Daftar <onboarding@resend.dev>';

  const response = await fetchWithTimeout('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [toEmail],
      subject,
      text,
      html,
    }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw createError(`Resend orqali email yuborilmadi: ${data.message || response.status}`, 502);
  }
}

function getPooledSmtpTransport(host, port, user, pass) {
  const key = `${host}:${port}:${user}:${pass.length}`;
  if (cachedTransport && cachedTransportKey === key) {
    return cachedTransport;
  }

  cachedTransport = nodemailer.createTransport({
    pool: true,
    maxConnections: 3,
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 4500,
    greetingTimeout: 4500,
    socketTimeout: 6500,
  });
  cachedTransportKey = key;
  return cachedTransport;
}

async function sendViaSmtp({ toEmail, subject, text, html }) {
  const cleanPass = cleanSecretSpaces(env.smtpPass);
  const from = parseFromHeader().formatted;

  const trySend = async (port) => {
    const transporter = getPooledSmtpTransport(env.smtpHost, port, env.smtpUser, cleanPass);
    await transporter.sendMail({ from, to: toEmail, subject, text, html });
  };

  try {
    await trySend(env.smtpPort);
  } catch (err) {
    const isNetworkError =
      err.code === 'ETIMEDOUT' ||
      err.code === 'ESOCKET' ||
      err.code === 'ECONNREFUSED' ||
      err.code === 'ENOTFOUND';

    if (isNetworkError && env.smtpPort !== 465) {
      try {
        await trySend(465);
        return;
      } catch (fallbackErr) {
        err = fallbackErr;
      }
    }

    if (err.code === 'EAUTH' || String(err.message || '').includes('535')) {
      throw createError(
        'Gmail App Password yaroqsiz yoki eskirgan (535). Yangi App Password yarating yoki Render uchun BREVO_API_KEY qo‘ying.',
        502
      );
    }

    if (
      err.code === 'ETIMEDOUT' ||
      err.code === 'ESOCKET' ||
      err.code === 'ECONNREFUSED'
    ) {
      throw createError(
        'Server SMTP portiga (587/465) ulanolmadi. Render Free serverda email uchun BREVO_API_KEY yoki EMAIL_WEBHOOK_URL ishlating.',
        502
      );
    }

    throw createError(`Email yuborib bo‘lmadi: ${err.message}`, 502);
  }
}

export async function sendVerificationEmail({ toEmail, name, code }) {
  const baseUrl = env.frontendUrl.endsWith('/')
    ? env.frontendUrl.slice(0, -1)
    : env.frontendUrl;
  const verifyLink = isPublicUrl(baseUrl)
    ? `${baseUrl}/verify-email?email=${encodeURIComponent(toEmail)}&code=${encodeURIComponent(code)}`
    : '';
  const { text, html } = buildEmailContent({ name, code, verifyLink });
  const subject = `Tasdiqlash kodi: ${code} — Nasiya Daftar`;

  if (env.emailWebhookUrl) {
    await sendViaWebhook({ toEmail, name, code, verifyLink, subject, text, html });
    return { sent: true };
  }

  if (env.brevoApiKey) {
    await sendViaBrevo({ toEmail, name, subject, text, html });
    return { sent: true };
  }

  if (env.resendApiKey) {
    await sendViaResend({ toEmail, subject, text, html });
    return { sent: true };
  }

  if (env.smtpUser && cleanSecretSpaces(env.smtpPass)) {
    await sendViaSmtp({ toEmail, subject, text, html });
    return { sent: true };
  }

  if (env.nodeEnv === 'production') {
    throw createError(
      'Email xizmati sozlanmagan. BREVO_API_KEY, RESEND_API_KEY yoki EMAIL_WEBHOOK_URL kiriting.',
      500
    );
  }

  console.log(`\n[EMAIL TEST] ${toEmail} -> Kod: ${code}\n`);
  return { sent: false, devCode: code };
}
