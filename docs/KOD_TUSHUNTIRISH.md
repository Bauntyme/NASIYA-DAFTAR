# Nasiya Daftar — Kod tuzilishi va himoya qo‘llanmasi

Bu qo‘llanma loyihaning har bir qismini tez tushunish va Demo-kunda mentor **"shu joyini tushuntirib ber"** yoki **"jonli o‘zgartirib ko‘rsat"** desa, qiynalmasdan bajarish uchun yozilgan.

---

## 1. Umumiy rasm: ma’lumot qanday aylanadi?

```text
Foydalanuvchi (Brauzer)
   │
   ├── Next.js Server sahifalar (dashboard/page.js, admin/page.js, customers/[id]/page.js)
   │      └── cookie’dan `nd_token` olib, `serverFetch` orqali backend’dan dastlabki ma’lumotni yuklaydi
   │
   └── React Client komponentlar (AuthForm.js, DashboardClient.js, CustomerDetailClient.js, AdminClient.js)
          └── tugma bosilganda `apiRequest` (src/lib/api.js) orqali Express API’ga so‘rov yuboradi
                 │
                 ▼
Backend Express (`backend/src/app.js`)
   └── routes/*.js  (yo‘lni aniqlaydi + requireAuth / requireRole tekshiradi)
          └── controllers/*.js  (req.body / req.params / req.query ni service’ga uzatadi)
                 └── services/*.js  (barcha biznes mantiq, tekshiruvlar va SQL so‘rovlar)
                        └── PostgreSQL (`users`, `email_verifications`, `customers`, `debts`)
```

---

## 2. Qaysi fayl nima vazifa bajaradi?

### Backend (`backend/src/`)
- `server.js` — loyihaning kirish nuqtasi: bazaga ulanadi (`connectDB`), Express serverni yoqadi (`app.listen`) va Telegram botni (`startTelegramBot`) ishga tushiradi.
- `app.js` — `cors`, `express.json()`, barcha `/api/*` yo‘nalishlari va oxirida `notFoundHandler` + `errorHandler` ni ulaydi.
- `config/env.js` — `.env` fayldagi o‘zgaruvchilarni (`DATABASE_URL`, `JWT_SECRET`, `TELEGRAM_BOT_TOKEN`, SMTP va h.k.) bitta `env` obyektiga yig‘adi.
- `config/db.js` — PostgreSQL `Pool` ni yaratadi va `initSchema()` ichida 4 ta jadvalni (`users`, `email_verifications`, `customers`, `debts`) yaratadi.
- `middlewares/authMiddleware.js`:
  - `requireAuth`: `Authorization: Bearer <token>` sarlavhasini tekshiradi, JWT’ni `jwt.verify` qiladi va bazadan `req.user` ni topadi.
  - `requireRole('admin')`: foydalanuvchi roli `admin` bo‘lmasa `403` xato qaytaradi.
- `middlewares/errorMiddleware.js` — barcha xatolarni bitta joyda ushlab foydalanuvchiga tushunarli JSON (`{ message }`) qaytaradi (masalan, PostgreSQL `23505` dublikat xatosini `409` ga aylantiradi).
- `utils/format.js` — telefonni `+998...` shakliga keltirish (`normalizePhone`), email/ID tekshirish (`isValidEmail`, `parsePositiveId`), summa matnini raqamga o‘girish (`parseSomAmount`), qarz holatini hisoblash (`computeDebtStatus`, `calcRemaining`).
- `services/authService.js` — emailga 6 xonali kod yuborish (`requestRegisterCode`), kodni tekshirib `users` ga yozish (`verifyAndRegister`) va kirish (`loginUser`).
- `services/customerService.js` — sotuvchi uchun mijozlar ro‘yxati (`listCustomers`), CRUD, Telegram eslatma (`sendCustomerReminder`) va ro‘yxatdan o‘tgan mijoz uchun barcha do‘konlardagi qarzlari (`getMyDebts`).
- `services/debtService.js` — qarz qo‘shish (`createDebt`), tahrirlash (`updateDebt`), to‘lov kiritish (`recordDebtPayment`) va o‘chirish (`deleteDebt`).
- `services/adminService.js` — admin statistikasi (`getAdminOverview`), do‘konchini bloklash/faollashtirish (`toggleUserStatus`) va o‘chirish (`deleteUserByAdmin`).
- `services/emailService.js` — emailga 6 xonali kod va havola yuboradi (HTTPS API: `BREVO_API_KEY` / `RESEND_API_KEY` / `EMAIL_WEBHOOK_URL` yoki Nodemailer SMTP orqali).
- `bot/telegramBot.js` va `services/telegramService.js` — Telegram’dan kelgan `/start`, `/qarzdorlar`, `/qarzim` buyruqlarini o‘qiydi (`pollUpdates`) va `sendTelegramMessage` orqali xabar yuboradi.

### Frontend (`frontend/src/`)
- `tailwind.config.js` — loyiha ranglari (`primary: '#16A34A'`, `primaryDark: '#15803D'`) va `darkMode: 'class'` sozlamasi.
- `app/globals.css` — tugma/havolalarga silliq `transition`, `.btn-shine`, `.card-hover`, `.hero-glow`, `.float-slow`, `.shimmer-box`, `stagger-1..4` kaskad, `pop-in`, `icon-spin`, `.marquee-track` lentalari va `.reveal` / `.is-visible` scroll animatsiyalari.
- `app/*/loading.js` — sahifalar almashganda darhol chiqadigan `shimmer-box` skeleton yuklanish ko‘rinishi (`/dashboard`, `/my-debts`, `/customers/[id]`, `/admin`).
- `app/api/session/route.js` — login bo‘lganda JWT tokenni brauzerga `httpOnly` cookie (`nd_token`) sifatida saqlaydi (`POST`), chiqishda esa o‘chiradi (`DELETE`).
- `lib/serverApi.js` — server sahifalarida (`dashboard/page.js`, `my-debts/page.js`, `admin/page.js`) cookie’dan token olib backendga `no-store` bilan so‘rov yuboradi.
- `lib/routes.js` — foydalanuvchi roliga qarab yo‘naltirish (`user -> /dashboard`, `customer -> /my-debts`, `admin -> /admin`).
- `lib/api.js` — brauzerdagi `apiRequest()` yordamchisi (`fetch` + xato xabarini olish) va sahifa ochilganda serverni uyg‘otuvchi `warmBackend()`.
- `lib/format.js` — so‘mni `"150 000 so‘m"` qilib ko‘rsatish (`formatMoney`), yozilayotgan raqamlarni har 3 xonada bo‘sh joy bilan ajratish (`formatMoneyInput` — oddiy `for` tsikl bilan) va sanani formatlash (`formatDate`).
- `components/`:
  - `MotionRoot.js` — butun ilova uchun `framer-motion` (`MotionConfig`) sozlamasi.
  - `LandingShowcase.js` — bosh sahifadagi Framer Motion (`useScroll`, `whileInView`, `layoutId`) va `marquee` lentalaridan iborat tanishuv ekrani hamda oxirida Kirish/Ro‘yxatdan o‘tish qismi.
  - `Navbar.js` — yuqori menyu, faol sahifa ajratgichi, rol nishoni, mobil menyu va `Chiqish` tugmasi.
  - `ThemeToggle.js` — kun/tun ikonka tugmasi (`<html>` ga `dark` klassini qo‘shadi/oladi va `localStorage` da saqlaydi).
  - `ConfirmDialog.js` — o‘chirishni tasdiqlaydigan zamonaviy modal oyna.
  - `AuthForm.js` — kirish va Sotuvchi / Mijoz tanlovli 2 bosqichli ro‘yxatdan o‘tish formasi.
  - `DashboardClient.js` — sotuvchi kabineti (statistika, mijoz qo‘shish/tahrirlash, tezkor qarz yozish, qidiruv, filtr, pagination).
  - `CustomerPortalClient.js` — ro‘yxatdan o‘tgan mijoz kabineti (`/my-debts`, barcha do‘konlardagi qarzlari va to‘lov foizlari).
  - `CustomerDetailClient.js` — bitta mijozning sahifasi (qarzlar ro‘yxati, to‘lov progress chizig‘i, qisman/to‘liq to‘lov, Telegramdan eslatish).
  - `AdminClient.js` — admin jadvali (foydalanuvchilar ro‘yxati, rol nishonlari, bloklash/ochish, o‘chirish).

---

## 3. Mentor "jonli o‘zgartirib ko‘rsat" desa qayerdan o‘zgartirasiz?

1. **Sahifadagi mijozlar sonini 8 tadan 10 taga o‘zgartirish:**
   - `frontend/src/app/dashboard/page.js`: `limit=8` ni `limit=10` ga
   - `frontend/src/components/DashboardClient.js`: `limit: '8'` ni `limit: '10'` ga (`fetchCustomers` ichida)
   - `backend/src/services/customerService.js`: `limit = 8` ni `limit = 10` ga
2. **Parol uzunligi yoki izoh minimal uzunligini o‘zgartirish:**
   - Backendda: `backend/src/services/authService.js` (`length < 6`) yoki `debtService.js` (`title.trim().length < 2`)
   - Frontendda: `frontend/src/components/AuthForm.js` yoki `CustomerDetailClient.js`
3. **Asosiy yashil rangni boshqa rangga almashtirish:**
   - `frontend/tailwind.config.js` ichidagi `primary` va `primaryDark` qiymatlarini o‘zgartirasiz.
4. **Telegram eslatma matnini o‘zgartirish:**
   - `backend/src/services/telegramService.js` ichidagi `formatReminderMessage` funksiyasi.
5. **Qarz holati badge rangini yoki matnini o‘zgartirish:**
   - `frontend/src/components/StatusBadge.js`.
6. **Yangi filtr tugmasini qo‘shish:**
   - `frontend/src/components/DashboardClient.js` boshidagi `FILTER_OPTIONS` massivi + `backend/src/services/customerService.js` ichidagi `enriched.filter(...)`.

---

## 4. Xavfsizlik qoidasi (TZ bo‘yicha juda muhim!)

- **Hech qachon** `backend/.env` yoki `frontend/.env.local` fayllarini GitHub’ga qo‘shmang (`.gitignore` ularni yashiradi; GitHub’da faqat `.env.example` turadi).
- Agar ishlab chiqish jarayonida Telegram bot tokeni, Gmail App Password yoki PostgreSQL paroli chat yoki skrinshotlarda ko‘rinib qolgan bo‘lsa, **Demo-kundan oldin** ularni yangilang:
  - `@BotFather` -> `/revoke` orqali yangi bot token oling;
  - Google Account -> App Passwords orqali eski app parolni o‘chirib yangisini yarating;
  - Render PostgreSQL dashboarddan kerak bo‘lsa parolni yangilang va `.env` hamda Render/Vercel Environment Variables ichida almashtiring.

---

## 5. `.env` fayllarida nima turibdi? (Mentor so‘rasa oddiy javob)

`.env` — maxfiy parol, token va server manzillarini koddan alohida saqlaydigan fayl. GitHub’ga yuklanmaydi (`.gitignore` to‘sib qo‘yadi).

### Backend (`backend/.env`) — atigi 7 ta qator
1. `DATABASE_URL` — PostgreSQL bazasiga ulanish manzili (login, parol, baza nomi).
2. `JWT_SECRET` — Foydalanuvchi login bo‘lganda beriladigan JWT tokenni imzolaydigan maxfiy kalit so‘z.
3. `CLIENT_URL` — Frontend sayt manzili (lokalda `http://localhost:3000`, deployda Vercel havolasi). Backend CORS ruxsati va email tasdiqlash havolasi uchun ishlatiladi.
4. `SMTP_USER` / `SMTP_PASS` — Lokal Gmail SMTP orqali kod yuborish uchun (16 belgili App Password).
5. `BREVO_API_KEY` (yoki `RESEND_API_KEY`, `EMAIL_WEBHOOK_URL`) — Render Free kabi SMTP portlari (587/465) yopiq serverlarda HTTPS (443) orqali tez va ishonchli email yuborish uchun.
6. `TELEGRAM_BOT_TOKEN` — `@BotFather` bergan maxfiy bot tokeni (Telegramga xabar yuborish va buyruq o‘qish uchun).
7. `TELEGRAM_BOT_USERNAME` — Botning username’i (saytdan botga o‘tish havolasi yasash uchun).

*(Qolgan standart sozlamalar — masalan, port `5000`, token muddati `7d`, Gmail server `smtp.gmail.com:587` — `backend/src/config/env.js` ichida tayyor turadi, shuning uchun `.env` ga yozish shart emas.)*

### Frontend (`frontend/.env.local`) — atigi 1 ta qator
1. `NEXT_PUBLIC_API_URL` — Frontend so‘rov yuboradigan backend API manzili (`http://localhost:5000/api` yoki Render havolasi).

---

## 6. Admin tomoni va Telegram botni qanday tushuntirasiz?

### A) Admin qismi (Backend + Frontend)
**Qanday himoyalangan?**
1. **Backend:** `backend/src/routes/adminRoutes.js` da `router.use(requireAuth, requireRole('admin'))` turadi — tokeni yo‘q foydalanuvchi `401`, oddiy `'user'` roldagi foydalanuvchi esa `403` oladi (`authMiddleware.js`).
2. **Frontend:** `frontend/src/app/admin/page.js` (Server komponent) cookie’dan `nd_token` olib `/admin/overview` ga so‘rov yuboradi. `401` kelsa `/login` ga, `403` kelsa `/dashboard` ga qaytaradi. `Navbar.js` ham `Admin panel` havolasini faqat `user.role === 'admin'` bo‘lgandagina ko‘rsatadi.

**Qanday ma’lumot chiqaradi va nima qila oladi?**
- `backend/src/services/adminService.js`:
  - `getAdminOverview`: 4 ta oddiy SQL so‘rov bilan foydalanuvchilar ro‘yxati, jami/faol do‘konlar soni, har bir do‘konning mijozlari soni va `calcRemaining` orqali umumiy qolgan qarzni hisoblab `AdminClient.js` ga beradi (qidiruv va pagination bilan).
  - `toggleUserStatus`: `is_active` ustunini `NOT is_active` qilib do‘konchini bloklaydi yoki faollashtiradi (`validateTargetUserId` orqali admin o‘zini bloklab qo‘ymasligi tekshiriladi).
  - `deleteUserByAdmin`: foydalanuvchini o‘chiradi (`ON DELETE CASCADE` sabab uning mijozlari va qarzlari ham bazadan tozalanadi).
- `frontend/src/components/AdminClient.js`: 4 ta `StatCard` kartasi, qidiruv formasi, foydalanuvchilar jadvali (`Bloklash` / `Faollashtirish` va `O‘chirish` tugmalari) va sahifalash (`Oldingi` / `Keyingi`) ni chizadi.

---

### B) Telegram bot (Backend + Frontend)
**1. Frontend + Backend qanday bog‘lanadi?**
- Do‘konchi ro‘yxatdan o‘tganda bazada `users.telegram_link_code = 'u_...'`, mijoz yaratilganda esa `customers.telegram_link_code = 'c_...'` generatsiya qilinadi (`generateLinkCode`).
- `backend/src/services/telegramService.js` dagi `buildTelegramLink` shu koddan `https://t.me/<bot>?start=u_...` yoki `c_...` havola yasab frontendga yuboradi.
- `DashboardClient.js` (do‘konchi uchun) va `CustomerDetailClient.js` (mijoz uchun) shu havolani tugma/link qilib chiqaradi.

**2. Telegram’da `/start` bosilganda nima bo‘ladi?**
- `backend/src/bot/telegramBot.js` (`startTelegramBot` -> `pollUpdates`) Telegram API `getUpdates` ga har 25 soniyada so‘rov yuborib yangi xabarlarni o‘qiydi (**long polling**, alohida webhook yoki qo‘shimcha kutubxona kerak emas).
- `/start u_...` kelsa — `users` jadvalida o‘sha kodli do‘konchiga `telegram_chat_id` yoziladi.
- `/start c_...` kelsa — `customers` jadvalida o‘sha kodli mijozga `telegram_chat_id` yoziladi.
- `/qarzdorlar` — ulangan do‘konchiga faol qarzlar ro‘yxatini yuboradi (`handleShopDebts`).
- `/qarzim` — ulangan mijozga o‘zining qolgan qarzlarini yuboradi (`handleMyDebts`).

**3. Saytdan eslatma qanday ketadi?**
- Mijoz sahifasida (`CustomerDetailClient.js`) **`Telegramdan eslatish`** tugmasi bosilganda `POST /api/customers/:id/remind` ga so‘rov ketadi.
- `customerService.js` dagi `sendCustomerReminder` faol qarzlarni olib `formatReminderMessage` bilan matn yasaydi: mijoz botga ulangan bo‘lsa mijozga, ulanmagan bo‘lsa nusxasini do‘konchining o‘ziga `sendTelegramMessage` (`fetch` POST) orqali yuboradi.
- Shuningdek, `CustomerDetailClient.js` da yangi qarz qo‘shayotganda belgi qo‘yilsa (`notifyTelegram`), `debtService.js` darhol mijozga yangi nasiya haqida xabar yuboradi.
