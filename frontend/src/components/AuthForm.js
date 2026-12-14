'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiRequest, warmBackend } from '../lib/api';
import { isValidEmail, onlyDigits } from '../lib/format';
import { getHomeRouteForRole } from '../lib/routes';
import AlertBanner from './AlertBanner';

const INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-green-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white';

function PasswordField({ id, autoComplete, value, onChange, placeholder, showPassword, onToggle }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-200">
        Parol
      </label>
      <div className="relative mt-1">
        <input
          id={id}
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 pr-20 text-sm text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-green-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {showPassword ? 'Yashirish' : 'Ko‘rish'}
        </button>
      </div>
    </div>
  );
}

export default function AuthForm({ mode = 'login', initialRole = 'user' }) {
  const isRegister = mode === 'register';
  const router = useRouter();

  const [role, setRole] = useState(initialRole === 'customer' ? 'customer' : 'user');
  const [step, setStep] = useState('details');
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    warmBackend();
  }, []);

  async function saveSessionAndRedirect(data) {
    const target = getHomeRouteForRole(data.user?.role);
    const sessionRes = await fetch('/api/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: data.token }),
    });

    if (!sessionRes.ok) {
      throw new Error('Sessiya saqlashda xatolik yuz berdi');
    }

    router.replace(target);
    router.refresh();
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError('Email yoki telefon raqamingizni kiriting');
      return;
    }
    if (password.length < 6) {
      setError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { identifier: identifier.trim(), password },
      });
      await saveSessionAndRedirect(data);
    } catch (err) {
      setError(err.message || 'Tizimga kirishda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  }

  async function requestVerificationCode() {
    setError('');
    setInfo('');

    if (name.trim().length < 2) {
      setError('Ismingizni to‘liq kiriting');
      return;
    }
    if (role === 'user' && shopName.trim().length < 2) {
      setError('Do‘kon nomini kamida 2 ta harf qilib kiriting');
      return;
    }
    if (!isValidEmail(email)) {
      setError('To‘g‘ri email manzil kiriting (masalan: ali@gmail.com)');
      return;
    }
    if (phone.includes('@')) {
      setError('Telefon katagiga raqam kiriting (masalan: +998901234567)');
      return;
    }
    if (onlyDigits(phone).length < 9) {
      setError('Telefon raqamingizni to‘liq kiriting (masalan: +998901234567)');
      return;
    }
    if (password.length < 6) {
      setError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
      return;
    }

    setLoading(true);
    try {
      const res = await apiRequest('/auth/request-code', {
        method: 'POST',
        body: {
          role,
          name: name.trim(),
          shopName: role === 'user' ? shopName.trim() : '',
          email: email.trim(),
          phone,
          password,
        },
      });
      setDevCode(res.devCode || '');
      setInfo(res.devCode ? 'Tasdiqlash kodi tayyor.' : res.message);
      setStep('verify');
    } catch (err) {
      setError(err.message || 'Kod yuborishda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestSubmit(event) {
    event.preventDefault();
    await requestVerificationCode();
  }

  async function handleVerifySubmit(event) {
    event.preventDefault();
    setError('');

    const cleanCode = code.trim();
    if (cleanCode.length !== 6 || onlyDigits(cleanCode).length !== 6) {
      setError('6 xonali tasdiqlash kodini kiriting');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/auth/verify-register', {
        method: 'POST',
        body: { email: email.trim(), code: cleanCode },
      });
      await saveSessionAndRedirect(data);
    } catch (err) {
      setError(err.message || 'Tasdiqlashda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  }

  let title = 'Tizimga kirish';
  let subtitle = 'Email yoki telefon raqamingiz bilan kiring.';

  if (isRegister) {
    if (step === 'verify') {
      title = 'Emailni tasdiqlash';
      subtitle = `${email.trim()} ga yuborilgan 6 xonali kodni yozing.`;
    } else if (role === 'customer') {
      title = 'Mijoz bo‘lib ro‘yxatdan o‘tish';
      subtitle = 'Do‘konlardagi qarzlaringiz va to‘lovlaringizni ko‘ring.';
    } else {
      title = 'Sotuvchi bo‘lib ro‘yxatdan o‘tish';
      subtitle = 'Do‘koningiz uchun yangi qarz daftari oching.';
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-surfaceLight p-6 shadow-lg shadow-slate-200/50 dark:border-slate-800 dark:bg-surfaceDark dark:shadow-none sm:p-8"
    >
      {isRegister && (
        <div className="mb-4 flex items-center gap-2 text-xs font-semibold">
          <span
            className={`rounded-full px-2.5 py-0.5 ${
              step === 'details'
                ? 'bg-green-50 text-primaryDark dark:bg-green-950 dark:text-green-400'
                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            1. Ma’lumotlar
          </span>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <span
            className={`rounded-full px-2.5 py-0.5 ${
              step === 'verify'
                ? 'bg-green-50 text-primaryDark dark:bg-green-950 dark:text-green-400'
                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
            }`}
          >
            2. Tasdiqlash
          </span>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={`${role}-${step}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.16 }}
        >
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        </motion.div>
      </AnimatePresence>

      {isRegister && step === 'details' && (
        <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900">
          {[
            { id: 'user', label: 'Sotuvchi (Do‘kon)' },
            { id: 'customer', label: 'Mijoz (Xaridor)' },
          ].map((item) => {
            const active = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setRole(item.id);
                  setError('');
                }}
                className={`relative rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'text-primaryDark dark:text-green-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="authRolePill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-slate-800"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4 space-y-2">
        <AlertBanner type="error" message={error} onClose={() => setError('')} />
        <AlertBanner type="success" message={info} onClose={() => setInfo('')} />
      </div>

      {!isRegister ? (
        <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="identifier" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Email yoki telefon
            </label>
            <input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="ali@gmail.com yoki +998901234567"
              className={INPUT_CLASS}
            />
          </div>

          <PasswordField
            id="loginPassword"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Parolingiz"
            showPassword={showPassword}
            onToggle={() => setShowPassword((prev) => !prev)}
          />

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="btn-shine w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 hover:bg-primaryDark disabled:opacity-60"
          >
            {loading ? 'Kirilmoqda...' : 'Kirish'}
          </motion.button>
        </form>
      ) : (
        <AnimatePresence mode="wait">
          {step === 'details' ? (
            <motion.form
              key="step-details"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleRequestSubmit}
              className="mt-5 space-y-3.5"
            >
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Ismingiz
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ali Alimovich"
                  className={INPUT_CLASS}
                />
              </div>

              <AnimatePresence initial={false}>
                {role === 'user' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    <label htmlFor="shopName" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                      Do‘kon nomi
                    </label>
                    <input
                      id="shopName"
                      name="shopName"
                      type="text"
                      autoComplete="organization"
                      required
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder="Baraka Market"
                      className={INPUT_CLASS}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ali@gmail.com"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Telefon raqam
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+998901234567"
                  className={INPUT_CLASS}
                />
              </div>

              <PasswordField
                id="registerPassword"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kamida 6 ta belgi"
                showPassword={showPassword}
                onToggle={() => setShowPassword((prev) => !prev)}
              />

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="btn-shine w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 hover:bg-primaryDark disabled:opacity-60"
              >
                {loading ? 'Yuborilmoqda...' : 'Davom etish'}
              </motion.button>
            </motion.form>
          ) : (
            <motion.form
              key="step-verify"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.18 }}
              onSubmit={handleVerifySubmit}
              className="mt-5 space-y-4"
            >
              {devCode && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-sm dark:border-slate-700 dark:bg-slate-900">
                  Tasdiqlash kodi: <strong className="font-mono text-base tracking-widest">{devCode}</strong>
                </div>
              )}

              <div>
                <label htmlFor="verifyCode" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  6 xonali kod
                </label>
                <input
                  id="verifyCode"
                  name="code"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(onlyDigits(e.target.value))}
                  placeholder="123456"
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-center font-mono text-lg tracking-[0.4em] text-slate-900 outline-none focus:border-primary focus:ring-2 focus:ring-green-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="btn-shine w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-green-600/20 hover:bg-primaryDark disabled:opacity-60"
              >
                {loading ? 'Tekshirilmoqda...' : 'Tasdiqlash'}
              </motion.button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setStep('details');
                    setCode('');
                    setError('');
                  }}
                  className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  Orqaga
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={requestVerificationCode}
                  className="font-semibold text-primary hover:underline dark:text-green-400"
                >
                  Qayta yuborish
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      )}

      <p className="mt-5 text-center text-sm text-slate-500 dark:text-slate-400">
        {isRegister ? (
          <>
            Akkauntingiz bormi?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline dark:text-green-400">
              Kirish
            </Link>
          </>
        ) : (
          <>
            Yangi foydalanuvchimisiz?{' '}
            <Link href="/register" className="font-semibold text-primary hover:underline dark:text-green-400">
              Ro‘yxatdan o‘tish
            </Link>
          </>
        )}
      </p>
    </motion.section>
  );
}
