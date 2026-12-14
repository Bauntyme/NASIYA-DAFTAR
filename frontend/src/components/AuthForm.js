'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiRequest, warmBackend } from '../lib/api';
import { isValidEmail, onlyDigits } from '../lib/format';
import { getHomeRouteForRole } from '../lib/routes';
import AlertBanner from './AlertBanner';

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white';

function PasswordField({ id, autoComplete, value, onChange, placeholder, showPassword, onToggle }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Parol
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 pr-20 text-sm text-zinc-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
        >
          {showPassword ? 'Yashirish' : 'Ko‘rish'}
        </button>
      </div>
    </div>
  );
}

export default function AuthForm({ mode = 'login', initialRole = 'user' }) {
  const isRegister = mode === 'register';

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
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    warmBackend();
  }, []);

  function showError(msg) {
    setError(msg);
    setShakeTrigger((prev) => prev + 1);
  }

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

    window.location.assign(target);
  }

  async function handleLoginSubmit(event) {
    event.preventDefault();
    setError('');

    if (!identifier.trim()) {
      showError('Email yoki telefon raqamingizni kiriting');
      return;
    }
    if (password.length < 6) {
      showError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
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
      showError(err.message || 'Tizimga kirishda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  }

  async function requestVerificationCode() {
    setError('');
    setInfo('');

    if (name.trim().length < 2) {
      showError('Ismingizni to‘liq kiriting');
      return;
    }
    if (role === 'user' && shopName.trim().length < 2) {
      showError('Do‘kon nomini kamida 2 ta harf qilib kiriting');
      return;
    }
    if (!isValidEmail(email)) {
      showError('To‘g‘ri email manzil kiriting (masalan: ali@gmail.com)');
      return;
    }
    if (phone.includes('@')) {
      showError('Telefon katagiga raqam kiriting (masalan: +998901234567)');
      return;
    }
    if (onlyDigits(phone).length < 9) {
      showError('Telefon raqamingizni to‘liq kiriting (masalan: +998901234567)');
      return;
    }
    if (password.length < 6) {
      showError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak');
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
      showError(err.message || 'Kod yuborishda xatolik yuz berdi');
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
      showError('6 xonali tasdiqlash kodini kiriting');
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
      showError(err.message || 'Tasdiqlashda xatolik yuz berdi');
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
      animate={{
        opacity: 1,
        y: 0,
        x: shakeTrigger > 0 ? [0, -7, 7, -4, 4, 0] : 0,
      }}
      key={shakeTrigger > 0 ? undefined : 'auth-card'}
      transition={{ duration: 0.3 }}
      className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-surfaceDark"
    >
      {isRegister && (
        <div className="h-1 w-full bg-zinc-100 dark:bg-zinc-900">
          <motion.div
            animate={{ width: step === 'verify' ? '100%' : '50%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="h-full bg-primary"
          />
        </div>
      )}

      <div className="p-6 sm:p-8">
        {isRegister && (
          <div className="mb-4 flex items-center gap-2 text-xs font-semibold">
            <span
              className={
                step === 'details'
                  ? 'text-primaryDark dark:text-emerald-400'
                  : 'text-zinc-400 dark:text-zinc-500'
              }
            >
              1. Ma’lumotlar
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <span
              className={
                step === 'verify'
                  ? 'text-primaryDark dark:text-emerald-400'
                  : 'text-zinc-400 dark:text-zinc-500'
              }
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
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">{title}</h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          </motion.div>
        </AnimatePresence>

        {isRegister && step === 'details' && (
          <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900">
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
                      ? 'text-zinc-900 dark:text-white'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="authRolePill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-zinc-800"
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
              <label htmlFor="identifier" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60 dark:bg-primary"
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
                  <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                      <label htmlFor="shopName" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                  <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                  <label htmlFor="phone" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60 dark:bg-primary"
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
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center text-sm dark:border-zinc-800 dark:bg-zinc-900">
                    Tasdiqlash kodi: <strong className="font-mono text-base tracking-widest">{devCode}</strong>
                  </div>
                )}

                <div>
                  <label htmlFor="verifyCode" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
                    className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-center font-mono text-lg tracking-[0.4em] text-zinc-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  />
                  <div className="mt-3 flex justify-center gap-2" aria-hidden="true">
                    {[0, 1, 2, 3, 4, 5].map((idx) => {
                      const filled = idx < code.length;
                      return (
                        <motion.span
                          key={idx}
                          animate={{ scale: filled ? 1.15 : 1 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                          className={`h-2 w-2 rounded-full ${
                            filled ? 'bg-primary' : 'bg-zinc-200 dark:bg-zinc-800'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60 dark:bg-primary"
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
                    className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  >
                    Orqaga
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={requestVerificationCode}
                    className="font-semibold text-primary hover:underline"
                  >
                    Qayta yuborish
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        )}

        <p className="mt-6 border-t border-zinc-100 pt-5 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          {isRegister ? (
            <>
              Akkauntingiz bormi?{' '}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Kirish
              </Link>
            </>
          ) : (
            <>
              Yangi foydalanuvchimisiz?{' '}
              <Link href="/register" className="font-semibold text-primary hover:underline">
                Ro‘yxatdan o‘tish
              </Link>
            </>
          )}
        </p>
      </div>
    </motion.section>
  );
}
