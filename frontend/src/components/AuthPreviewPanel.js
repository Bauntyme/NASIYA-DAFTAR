'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { getInitials, isValidEmail } from '../lib/format';
import { getRoleLabel } from '../lib/routes';

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Number(totalSeconds || 0));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function AuthPreviewPanel({
  isRegister,
  step,
  role,
  name,
  shopName,
  email,
  phonePreview,
  phoneDigitsCount,
  identifier,
  code,
  expiresLeft,
  verifiedUser,
}) {
  const displayTitle =
    role === 'user' ? shopName.trim() || 'Do‘koningiz nomi' : name.trim() || 'Ismingiz';
  const displaySub =
    role === 'user' ? name.trim() || 'Sotuvchi ismi' : 'Shaxsiy xaridor kabineti';
  const avatarText = getInitials(role === 'user' ? shopName || name : name);
  const emailValid = isValidEmail(email);
  const phoneValid = phoneDigitsCount >= 9 && phoneDigitsCount <= 15;

  const trimmedIdentifier = String(identifier || '').trim();
  const identifierMode = !trimmedIdentifier
    ? 'kutish'
    : trimmedIdentifier.includes('@')
    ? 'email'
    : 'phone';

  const activeStateKey = verifiedUser
    ? 'verified'
    : !isRegister
    ? 'login'
    : step === 'verify'
    ? 'verify'
    : 'details';

  return (
    <aside className="order-2 flex flex-col justify-between rounded-2xl bg-forest p-6 text-white dark:border dark:border-emerald-900/60 dark:bg-[#0D1E17] sm:p-8 lg:order-1 lg:col-span-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {verifiedUser
              ? 'Tasdiqlandi'
              : !isRegister
              ? 'Hisobga kirish'
              : step === 'verify'
              ? '2-bosqich · Email kodi'
              : '1-bosqich · Jonli karta'}
          </span>

          {isRegister && step === 'verify' && !verifiedUser && (
            <span className="tabular-nums rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-200">
              {formatCountdown(expiresLeft)}
            </span>
          )}
        </div>

        <AnimatePresence mode="wait">
          {activeStateKey === 'verified' && (
            <motion.div
              key="panel-verified"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-6 space-y-4"
            >
              <h2 className="text-2xl font-extrabold tracking-tight">
                Xush kelibsiz, {verifiedUser.name}!
              </h2>
              <p className="text-sm leading-relaxed text-zinc-300">
                Sessiya xavfsiz saqlandi. Sizni {getRoleLabel(verifiedUser.role).toLowerCase()} kabinetingizga
                yo‘naltiryapmiz.
              </p>
              <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-4 text-sm">
                <p className="text-xs text-emerald-300">Faol profil</p>
                <p className="mt-1 font-bold text-white">
                  {verifiedUser.shopName || verifiedUser.name}
                </p>
                <p className="mt-0.5 text-xs text-zinc-300">{verifiedUser.phone}</p>
              </div>
            </motion.div>
          )}

          {activeStateKey === 'verify' && (
            <motion.div
              key="panel-verify"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-6 space-y-5"
            >
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  6 xonali kodni kiriting
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  Xat <span className="font-semibold text-white">{email.trim()}</span> manziliga
                  yuborildi. Xatdagi havolani bosish orqali ham kirish mumkin.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  Kiritilayotgan kod ko‘rinishi
                </p>
                <div className="mt-3 grid grid-cols-6 gap-2" aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5].map((idx) => {
                    const digit = code[idx] || '';
                    return (
                      <motion.div
                        key={idx}
                        animate={{ scale: digit ? 1.04 : 1 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                        className={`flex h-10 items-center justify-center rounded-lg border font-mono text-base font-bold ${
                          digit
                            ? 'border-emerald-400/60 bg-emerald-500/20 text-white'
                            : 'border-white/10 bg-white/5 text-white/30'
                        }`}
                      >
                        {digit || '•'}
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <ul className="space-y-2 text-xs text-zinc-300">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Nusxalangan kodni birinchi katakka joylashtirish (`Ctrl+V`) mumkin
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Xat ko‘rinmasa Spam yoki Promo bo‘limini tekshiring
                </li>
              </ul>
            </motion.div>
          )}

          {activeStateKey === 'details' && (
            <motion.div
              key="panel-details"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-6 space-y-5"
            >
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  Yangi daftaringiz ko‘rinishi
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">
                  Ma’lumot yozganingiz sari hisob kartangiz shu yerda jonli shakllanadi.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                    {avatarText}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      {role === 'customer' ? 'Mijoz kabineti' : 'Sotuvchi daftari'}
                    </span>
                    <p className="mt-1 truncate text-sm font-bold text-white">{displayTitle}</p>
                    <p className="truncate text-xs text-zinc-300">{displaySub}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-400">Email</span>
                    <span className="flex items-center gap-1.5 truncate font-medium text-zinc-100">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          emailValid ? 'bg-emerald-400' : 'bg-white/25'
                        }`}
                      />
                      {email.trim() || 'ali@gmail.com'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-400">Telefon</span>
                    <span className="flex items-center gap-1.5 font-medium text-zinc-100">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          phoneValid ? 'bg-emerald-400' : 'bg-white/25'
                        }`}
                      />
                      {phonePreview || '+998901234567'}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeStateKey === 'login' && (
            <motion.div
              key="panel-login"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-6 space-y-5"
            >
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  Qayta xush kelibsiz
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  Sotuvchi, mijoz yoki admin — barcha rollar bitta kirish sahifasi orqali o‘z
                  kabinetiga yo‘naltiriladi.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Aniqlangan kirish usuli</span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-emerald-300">
                    {identifierMode === 'email'
                      ? 'Email manzil'
                      : identifierMode === 'phone'
                      ? 'Telefon raqam'
                      : 'Kutilmoqda'}
                  </span>
                </div>
                <p className="mt-2 truncate font-mono text-sm text-white">
                  {trimmedIdentifier || '+998901234567 / ali@gmail.com'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="font-bold text-white">Sotuvchi</p>
                  <p className="mt-1 text-zinc-300">Mijozlar va nasiya daftari</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="font-bold text-white">Mijoz</p>
                  <p className="mt-1 text-zinc-300">Qoldiq va to‘lov tarixi</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 border-t border-white/10 pt-4 text-xs text-zinc-300">
        {isRegister
          ? 'Email tasdiqlangach hisob avtomatik ochiladi va kabinetga kirasiz.'
          : 'Parolingiz shifrlangan holda saqlanadi, sessiya esa himoyalangan cookie’da yuradi.'}
      </div>
    </aside>
  );
}
