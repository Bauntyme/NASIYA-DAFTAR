import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { createError } from '../utils/appError.js';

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
        <a href="${verifyLink}" style="background: #16A34A; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; font-weight: bold;">
          Emailni tasdiqlash
        </a>
      </p>
      <p style="font-size: 12px; color: #64748B;">Kod 10 daqiqa davomida amal qiladi.</p>
    </div>
  `;

  return { text, html };
}

export async function sendVerificationEmail({ toEmail, name, code }) {
  const baseUrl = env.frontendUrl.endsWith('/')
    ? env.frontendUrl.slice(0, -1)
    : env.frontendUrl;
  const verifyLink = `${baseUrl}/verify-email?email=${encodeURIComponent(toEmail)}&code=${encodeURIComponent(code)}`;
  const { text, html } = buildEmailContent({ name, code, verifyLink });
  const subject = 'Nasiya Daftar — Emailni tasdiqlash kodi';

  if (env.smtpUser && env.smtpPass) {
    const transporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });

    const from = env.smtpFrom || `Nasiya Daftar <${env.smtpUser}>`;
    try {
      await transporter.sendMail({ from, to: toEmail, subject, text, html });
      return { sent: true };
    } catch (err) {
      throw createError(`Email yuborib bo‘lmadi: ${err.message}`, 502);
    }
  }

  if (env.nodeEnv === 'production') {
    throw createError('Email yuborish uchun SMTP_USER va SMTP_PASS sozlanmagan', 500);
  }

  console.log(`\n[EMAIL TEST] ${toEmail} -> Kod: ${code} | Havola: ${verifyLink}\n`);
  return { sent: false, devCode: code };
}
