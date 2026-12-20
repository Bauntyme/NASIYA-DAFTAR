'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiRequest, warmBackend } from '../lib/api';
import { isValidEmail, onlyDigits } from '../lib/format';
import { getHomeRouteForRole } from '../lib/routes';
import AlertBanner from './AlertBanner';
import ThemeToggle from './ThemeToggle';
import './auth.css';
import OtpCodeInput from './OtpCodeInput';

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white';

function formatPhone(raw) {
  const digits = onlyDigits(raw);
  const local = digits.length === 9 ? digits : digits.length === 12 && digits.startsWith('998') ? digits.slice(3) : '';
  if (!local || !/^[+()\d\s-]+$/.test(raw)) return raw;
  return '+998 ' + local.replace(/(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4');
}

const fieldHints = {
  name: 'Ismingizni kiriting.',
  shopName: 'Do‘kon nomini kiriting.',
  email: 'Email manzilini tekshiring.',
  phone: 'Telefon raqamingizni kiriting.',
  identifier: 'Email yoki telefon raqamingizni kiriting.',
  password: 'Parolni kiriting.',
};

function explainInvalid(event) {
  const field = event.target;
  if (field.validity.tooShort) field.setCustomValidity('Kamida 6 ta belgi kiriting.');
  else if (fieldHints[field.name]) field.setCustomValidity(fieldHints[field.name]);
}

function getEmailProvider(rawEmail) {
  const domain = String(rawEmail || '').trim().toLowerCase().split('@')[1] || '';
  if (domain === 'gmail.com') return { label: 'Gmail’ni ochish', href: 'https://mail.google.com' };
  if (domain === 'mail.ru' || domain === 'inbox.ru' || domain === 'list.ru' || domain === 'bk.ru') {
    return { label: 'Mail.ru’ni ochish', href: 'https://e.mail.ru' };
  }
  if (domain.startsWith('yandex.')) {
    return { label: 'Yandex Mail’ni ochish', href: 'https://mail.yandex.ru' };
  }
  if (domain === 'outlook.com' || domain === 'hotmail.com' || domain === 'live.com') {
    return { label: 'Outlook’ni ochish', href: 'https://outlook.live.com' };
  }
  return null;
}

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 3l18 18M10.58 10.58a2 2 0 102.83 2.83M9.88 5.09A9.77 9.77 0 0112 5c5 0 9.27 3.11 11 7a11.8 11.8 0 01-4.18 5.04M6.61 6.61A11.83 11.83 0 001 12c1.73 3.89 6 7 11 7 1.62 0 3.16-.33 4.55-.93"
        />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function PasswordField({ id, autoComplete, value, onChange, placeholder, showPassword, onToggle, showStrength = false }) {


  return (
    <div>
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Parol
        </label>
        {showStrength && value.length > 0 && (
          <span className="text-xs text-zinc-500 dark:text-zinc-300">
            {value.length < 6 ? 'Yana ' + (6 - value.length) + ' ta belgi' : '✓ 6 ta yoki ko‘proq belgi'}
          </span>
        )}
      </div>
      <div className="relative mt-1.5">
        <input
          id={id}
          name="password"
          minLength={6}
          type={showPassword ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-zinc-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={showPassword ? 'Parolni yashirish' : 'Parolni ko‘rish'}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
        >
          <EyeIcon visible={showPassword} />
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
  const [resendLeft, setResendLeft] = useState(0);
  const [expiresLeft, setExpiresLeft] = useState(600);
  const [verifiedUser, setVerifiedUser] = useState(null);

  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    warmBackend();
  }, []);

  useEffect(() => {
    if (!isRegister || step !== 'verify' || verifiedUser) return;
    const timer = setInterval(() => {
      setResendLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setExpiresLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isRegister, step, verifiedUser]);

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

    setVerifiedUser(data.user);
    setTimeout(() => {
      window.location.assign(target);
    }, 450);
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

    const phoneDigits = onlyDigits(phone);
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
    if (!/^[+()\d\s-]+$/.test(phone) || phoneDigits.length < 9 || phoneDigits.length > 15) {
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
      setCode('');
      setDevCode(res.devCode || '');
      setInfo(step === 'verify' ? 'Yangi kod yuborildi.' : '');
      setResendLeft(60);
      setExpiresLeft(600);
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

  async function verifySubmittedCode(rawCode) {
    if (loading || verifiedUser) return;
    setError('');

    const cleanCode = onlyDigits(rawCode);
    if (cleanCode.length !== 6) {
      showError('6 xonali tasdiqlash kodini to‘liq kiriting');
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

  async function handleVerifySubmit(event) {
    event.preventDefault();
    await verifySubmittedCode(code);
  }

  const title = !isRegister ? 'Tizimga kirish'
    : step === 'verify' ? 'Emailni tasdiqlang' : 'Ro‘yxatdan o‘tish';
  const emailProvider = getEmailProvider(email);


  return (
    <section className="auth-spread">
      <div className="auth-art" aria-hidden="true">
        <img src={isRegister ? '/daftar.webp' : '/mahalla.webp'} alt="" fetchPriority="high" />
      </div>
      <div className="auth-side" onInvalid={explainInvalid} onInput={(event) => {
        event.target.setCustomValidity?.('');
        if (error) setError('');
      }}>
        <nav aria-label="Asosiy" className="auth-nav">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
            <img src="/logo.svg" width="30" height="30" alt="" /> Nasiya Daftar
          </Link>
          <div className="flex items-center gap-4">
            <Link className="demo-link" href="/#muammo-yechim">Demoni ko‘rish <span aria-hidden="true">↗</span></Link>
            <ThemeToggle />
          </div>
        </nav>
      <motion.div
        animate={{
          x:
            shakeTrigger === 0
              ? 0
              : shakeTrigger % 2 === 1
              ? [0, -7, 7, -4, 4, 0]
              : [0, -6, 6, -3, 3, 0],
        }}
        transition={{ duration: 0.32 }}
        className="auth-content"
      >
        <div>
          <AnimatePresence mode="wait">
            {verifiedUser ? (
              <motion.div
                key="auth-verified"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="flex min-h-[320px] flex-col items-center justify-center py-8 text-center"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-primary dark:bg-emerald-950/60">
                  <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <motion.path
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.38, ease: 'easeOut' }}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </span>
                <h2 className="mt-4 text-xl font-bold text-zinc-900 dark:text-white">
                  Muvaffaqiyatli kirdingiz!
                </h2>
                <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                  Kabinetingiz ochilmoqda...
                </p>
              </motion.div>
            ) : (
              <motion.div key="auth-form-body" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {isRegister && (
                  <div className="auth-steps" aria-label="Ro‘yxatdan o‘tish bosqichlari">
                    <span aria-current={step === 'details' ? 'step' : undefined}>
                      {step === 'details' ? '01' : '✓'} Ma’lumotlar
                    </span>
                    <i aria-hidden="true" />
                    <span aria-current={step === 'verify' ? 'step' : undefined}>02 Tasdiqlash</span>
                  </div>
                )}
                <h1>{title}</h1>
                {!isRegister && <p className="auth-note">Sotuvchi va mijozlar bir xil sahifadan kiradi.</p>}

                {isRegister && step === 'details' && (
                  <div>
                  <div className="auth-roles" role="group" aria-label="Hisob turi">
                    {[
                      { id: 'user', title: 'Sotuvchi' },
                      { id: 'customer', title: 'Mijoz' },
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
                          disabled={loading}
                          aria-pressed={active}
                        >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                            {item.id === 'user'
                              ? <path d="M3 10l2-6h14l2 6a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0M5 13v7h14v-7M10 20v-5h4v5" />
                              : <><circle cx="12" cy="7" r="4" /><path d="M4 21v-2a8 6 0 0116 0v2" /></>}
                          </svg>
                          {item.title}
                          {active && <motion.span layoutId="authRoleLine" transition={{ duration: 0.2 }} />}
                        </button>
                      );
                    })}
                  </div>
                  <p className="role-note" aria-live="polite">
                    {role === 'user' ? 'Mijozlarga berilgan nasiya va to‘lovlarni yozib borasiz.'
                      : 'Qarzlaringizni ko‘rish uchun do‘konga bergan raqamingizni kiriting.'}
                  </p>
                  </div>
                )}

                <div className="mt-4 space-y-2">
                  <AlertBanner type="error" message={error} onClose={() => setError('')} />
                  <AlertBanner type="success" message={info} onClose={() => setInfo('')} />
                </div>

                {!isRegister ? (
                  <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <label htmlFor="identifier" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                          Email yoki telefon
                        </label>
                      </div>
                      <input
                        id="identifier"
                        name="identifier"
                        type="text"
                        autoComplete="username"
                        required
                        value={identifier}
                        onChange={(e) => {
                          setIdentifier(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="Email yoki +998…"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <PasswordField
                      id="loginPassword"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder="Parolingiz"
                      showPassword={showPassword}
                      onToggle={() => setShowPassword((prev) => !prev)}
                    />

                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={loading}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60 dark:bg-primary"
                    >
                      {loading && (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      )}
                      <span>{loading ? 'Tekshirilmoqda...' : 'Kabinetga kirish →'}</span>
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
                        <div className={role === 'user' ? 'grid gap-3.5 sm:grid-cols-2' : ''}>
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
                            placeholder="Ism va familiya"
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

                        </div>

                        <div className="grid gap-3.5 sm:grid-cols-2">
                          <div>
                            <div className="flex items-center justify-between">
                              <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                Email
                              </label>
                            </div>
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
                            <div className="flex items-center justify-between">
                              <label htmlFor="phone" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                Telefon raqam
                              </label>
                            </div>
                            <input
                              id="phone"
                              name="phone"
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel"
                              required
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              onBlur={(e) => setPhone(formatPhone(e.target.value))}
                              placeholder="+998 90 123 45 67"
                              className={INPUT_CLASS}
                            />
                          </div>
                        </div>

                        <PasswordField
                          id="registerPassword"
                          autoComplete="new-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Kamida 6 ta belgi"
                          showPassword={showPassword}
                          onToggle={() => setShowPassword((prev) => !prev)}
                          showStrength
                        />

                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          disabled={loading}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-60 dark:bg-primary"
                        >
                          {loading && (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          )}
                          <span>{loading ? 'Kod yuborilmoqda...' : 'Emailga kod yuborish →'}</span>
                        </motion.button>
                      </motion.form>
                    ) : (
                      <motion.form
                        key="step-verify"
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 12 }}
                        transition={{ duration: 0.2 }}
                        onSubmit={handleVerifySubmit}
                        className="mt-5 space-y-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-canvasLight px-3.5 py-2.5 text-xs dark:border-zinc-800 dark:bg-canvasDark">
                          <div className="min-w-0">
                            <span className="text-zinc-500 dark:text-zinc-400">Kod yuborildi · </span>
                            <span className="font-semibold text-zinc-900 dark:text-white">
                              {email.trim()}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            {emailProvider && (
                              <a
                                href={emailProvider.href}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold text-primary hover:underline"
                              >
                                {emailProvider.label} ↗
                              </a>
                            )}
                            <button
                              type="button"
                              disabled={loading}
                              onClick={() => {
                                setStep('details');
                                setInfo('');
                                setCode('');
                                setError('');
                              }}
                              className="font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                            >
                              O‘zgartirish
                            </button>
                          </div>
                        </div>

                        {devCode && (
                          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm dark:border-emerald-900/60 dark:bg-emerald-950/30">
                            <div>
                              <span className="text-xs text-zinc-600 dark:text-zinc-300">Test kodi: </span>
                              <strong className="font-mono text-base tracking-widest text-primaryDark dark:text-emerald-300">
                                {devCode}
                              </strong>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setCode(devCode);
                                verifySubmittedCode(devCode);
                              }}
                              className="rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-primaryDark dark:bg-primary"
                            >
                              Kodni kiritish
                            </button>
                          </div>
                        )}

                        <div className="space-y-3 py-1">
                          <p className="text-center text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            6 xonali kodni kiriting yoki shu yerga joylang.
                          </p>
                          <OtpCodeInput
                            value={code}
                            onChange={(next) => {
                              setCode(next);
                              if (error) setError('');
                            }}
                            onComplete={(completeCode) => verifySubmittedCode(completeCode)}
                            disabled={loading}
                            hasError={Boolean(error)}
                          />
                        </div>

                        {expiresLeft > 0 && (
                          <p className="text-center text-sm tabular-nums">
                            Kodning amal qilish muddati　{Math.floor(expiresLeft / 60)}:{String(expiresLeft % 60).padStart(2, '0')}
                          </p>
                        )}
                        {expiresLeft === 0 && (
                          <p className="text-center text-xs font-semibold text-red-600 dark:text-red-400">
                            Kodning 10 daqiqalik muddati tugadi. Yangi kod so‘rang.
                          </p>
                        )}

                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          disabled={loading || onlyDigits(code).length !== 6}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-white hover:bg-primaryDark disabled:opacity-50 dark:bg-primary"
                        >
                          {loading && (
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          )}
                          <span>{loading ? 'Tekshirilmoqda...' : 'Tasdiqlash va kirish'}</span>
                        </motion.button>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => {
                              setStep('details');
                                setInfo('');
                              setCode('');
                              setError('');
                            }}
                            className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                          >
                            ← Orqaga qaytish
                          </button>

                          {resendLeft > 0 ? (
                            <span className="tabular-nums text-zinc-400 dark:text-zinc-500">
                              Qayta yuborish: {resendLeft}s
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={loading}
                              onClick={requestVerificationCode}
                              className="font-semibold text-primary hover:underline"
                            >
                              Yangi kod yuborish
                            </button>
                          )}
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>
                )}

                <p className="auth-switch mt-5 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  {isRegister ? (
                    <>
                      Hisobingiz bormi?{' '}
                      <Link href="/login" className="font-semibold text-primary hover:underline">
                        Tizimga kirish
                      </Link>
                    </>
                  ) : (
                    <>
                      Hisobingiz yo‘qmi?{' '}
                      <Link href="/register" className="font-semibold text-primary hover:underline">
                        Ro‘yxatdan o‘tish
                      </Link>
                    </>
                  )}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      </div>
    </section>
  );
}
