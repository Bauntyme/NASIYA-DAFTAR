import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { createError } from '../utils/appError.js';

let cachedTransport = null;
let cachedTransportKey = '';

function cleanSecretSpaces(value) {
  return String(value || '').split(' ').join('').trim();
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
  const text = [
    `Assalomu alaykum, ${name}!`,
    '',
    `Nasiya Daftar ro‘yxatdan o‘tish kodingiz: ${code}`,
    `Yoki tasdiqlash havolasi: ${verifyLink}`,
    '',
    'Kod 10 daqiqa davomida amal qiladi.',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #0F172A;">
      <h2 style="color: #16A34A;">Nasiya Daftar — Email tasdiqlash</h2>
      <p>Assalomu alaykum, <strong>${name}</strong>!</p>
      <p>Akkauntingizni yaratish uchun quyidagi 6 xonali kodni kiriting:</p>
      <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 20px; background: #F0FDF4; color: #15803D; border-radius: 8px; text-align: center; margin: 16px 0;">
        ${code}
      </div>
      <p>Yoki bitta tugma bilan tasdiqlang:</p>
      <p style="margin: 20px 0;">
        <a href="${verifyLink}" style="display: inline-block; background: #16A34A; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; font-weight: bold;">
          Emailni tasdiqlash
        </a>
      </p>
      <p style="font-size: 12px; color: #64748B;">Kod 10 daqiqa davomida amal qiladi.</p>
    </div>
  `;

  return { text, html };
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
  const response = await fetchWithTimeout(env.emailWebhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: env.emailWebhookSecret || undefined,
      to: toEmail,
      name,
      code,
      verifyLink,
      subject,
      text,
      html,
    }),
  });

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
  const verifyLink = `${baseUrl}/verify-email?email=${encodeURIComponent(toEmail)}&code=${encodeURIComponent(code)}`;
  const { text, html } = buildEmailContent({ name, code, verifyLink });
  const subject = 'Nasiya Daftar — Emailni tasdiqlash kodi';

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

  console.log(`\n[EMAIL TEST] ${toEmail} -> Kod: ${code} | Havola: ${verifyLink}\n`);
  return { sent: false, devCode: code };
}
