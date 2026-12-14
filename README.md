# Nasiya Daftar — Do'konlar uchun qarz (nasiya) hisobi

Kichik mahalla va oziq-ovqat do'konlari uchun mijozlar qarzi (nasiya) hisobini telefonda yuritish va Telegram orqali eslatma yuborish tizimi.

- **Jonli havola (Frontend):** `[Deploy qilingandan keyin qo'shiladi]`
- **Backend API:** `[Deploy qilingandan keyin qo'shiladi]`
- **Figma maket:** https://www.figma.com/design/RO5ZvVcvRt8aYGvszdsxos
- **Telegram bot:** https://t.me/nasiya_daftar_demo_bot (`@nasiya_daftar_demo_bot`)

---

## 1. Muammo va Maqsadli auditoriya

### Muammo
Kichik mahalla do'konlari doimiy xaridorlarga mahsulotni nasiyaga (qarzga) beradi va hisobni qog'oz daftarda yuritadi. Daftar yo'qolishi yoki yirtilishi mumkin, umumiy qarz summasi va muddati o'tgan qarzlarni topish qiyin, xaridorga eslatma yuborish esa noqulay.

### Maqsadli auditoriya (MA)
O'zbekistondagi mahalla oziq-ovqat do'konlari, xo'jalik mollari do'konlari va kichik savdo nuqtalari egalari (25–55 yosh).

### Muammoni tekshirish (Mini-intervyu)
*(3–5 ta do'konchi bilan suhbatdan so'ng natijalarni shu yerga yozib qo'ying.)*
- Do'konchi №1: `[Suhbat xulosasi]`
- Do'konchi №2: `[Suhbat xulosasi]`
- Do'konchi №3: `[Suhbat xulosasi]`

### Qiymat taklifi (1 gapda)
Qarzni qog'oz daftarda yuritib hisobda adashadigan kichik do'kon egalari uchun **Nasiya Daftar** telefonda mijozlar qarzini tez yozish, tarixini saqlash va Telegram orqali eslatma yuborish imkonini beradi — yo'qoladigan qog'oz daftar yoki murakkab Exceldan farqli o'laroq.

### Monetizatsiya (Gipoteza)
- **Bepul tarif:** 1 ta do'kon, 30 tagacha mijoz.
- **Pro obuna (oyiga 49 000 so'm):** Cheksiz mijozlar, Telegram eslatmalar va oylik hisobotlar.

### Birinchi foydalanuvchilarni topish kanallari
1. Yaqin atrofdagi mahalla do'konlariga shaxsan kirib ko'rsatish.
2. Savdogarlar va tadbirkorlarning Telegram guruhlari.
3. Instagram / TikTok orqali qisqa video qo'llanmalar.

---

## 2. Texnik stek

- **Frontend:** Next.js 15 (App Router), React 19, Tailwind CSS (custom tema va Tun/Kun rejimi), JavaScript (ES6+)
- **Backend:** Node.js, Express.js (`route / controller / service` arxitekturasi), JWT, bcryptjs, Nodemailer (email tasdiqlash kodi/havolasi), CORS
- **Ma'lumotlar bazasi:** PostgreSQL (Render) + `pg` (3 ta bog'liq jadval: `users`, `customers`, `debts`)
- **Telegram bot:** Telegram Bot API (`fetch` long-polling + `sendMessage`)

---

## 3. Ma'lumotlar bazasi sxemasi (PostgreSQL)

```text
users (1) ────────< (N) customers (1) ────────< (N) debts
```

1. **`users`**: `id`, `name`, `email` (unique), `phone` (unique), `shop_name`, `password_hash`, `role` (`user` — sotuvchi | `customer` — mijoz | `admin`), `is_active`, `email_verified`, `telegram_chat_id`, `telegram_link_code`, `created_at`, `updated_at`
2. **`email_verifications`**: `email` (PK), `code_hash`, `name`, `shop_name`, `phone`, `role`, `password_hash`, `attempts`, `expires_at`, `created_at`
3. **`customers`**: `id`, `owner_id` (FK -> `users.id`), `full_name`, `phone`, `note`, `telegram_chat_id`, `telegram_link_code`, `created_at`, `updated_at`
4. **`debts`**: `id`, `owner_id` (FK -> `users.id`), `customer_id` (FK -> `customers.id`), `title`, `amount`, `paid_amount`, `due_date`, `status` (`unpaid` | `partial` | `paid`), `created_at`, `updated_at`

---

## 4. API Endpointlar

### Auth
- `POST /api/auth/request-code` — Emailga 6 xonali tasdiqlash kodi va havola yuborish
- `POST /api/auth/verify-register` — Email kodini tasdiqlab yangi do'konchi akkauntini yaratish
- `POST /api/auth/login` — Email yoki telefon va parol bilan kirish
- `GET /api/auth/me` — Joriy foydalanuvchi profili (Bearer token)

### Mijozlar (`Authorization: Bearer <token>`)
- `GET /api/customers?search=&status=&page=1&limit=8` — Mijozlar ro'yxati, qidiruv, filtr va pagination
- `POST /api/customers` — Yangi mijoz qo'shish
- `GET /api/customers/:id` — Mijoz kartochkasi va uning qarzlari
- `PUT /api/customers/:id` — Mijoz ma'lumotlarini tahrirlash
- `DELETE /api/customers/:id` — Mijoz va uning qarzlarini o'chirish
- `POST /api/customers/:id/remind` — Telegram bot orqali eslatma yuborish

### Nasiyalar (`Authorization: Bearer <token>`)
- `POST /api/debts` — Yangi nasiya qo'shish
- `PUT /api/debts/:id` — Nasiyani tahrirlash
- `PATCH /api/debts/:id/pay` — To'lov kiritish
- `DELETE /api/debts/:id` — Nasiyani o'chirish

### Mijoz kabineti (`role: customer`)
- `GET /api/my-debts?search=&status=&page=1&limit=8` — Ro'yxatdan o'tgan mijozning telefon raqami bo'yicha barcha do'konlardagi qarz va to'lovlari

### Admin (`role: admin`)
- `GET /api/admin/overview?search=&page=1&limit=10` — Platforma statistikasi va do'konchilar ro'yxati
- `PATCH /api/admin/users/:id/toggle` — Do'konchini faollashtirish / bloklash
- `DELETE /api/admin/users/:id` — Foydalanuvchi va ma'lumotlarini o'chirish

---

## 5. Loyihani ishga tushirish

Qo‘shimcha qo‘llanmalar:
- [Kod tuzilishi va himoya qo‘llanmasi](./docs/KOD_TUSHUNTIRISH.md)
- [3 haftalik kunma-kun reja](./docs/KUNMA_KUN_REJA.md)
- [Figma 5 ta ekran qo‘llanmasi](./docs/FIGMA_QOLANMA.md)
- [Demo-kun prezentatsiya matni](./docs/DEMO_DAY_PREZENTATSIYA.md)
- [Render + Vercel deploy qo‘llanmasi](./docs/DEPLOY_QOLANMA.md)

### 1) Backend sozlash
```bash
cd backend
npm install
cp .env.example .env
```
`backend/.env` ichida `DATABASE_URL` ga PostgreSQL (masalan, Render PostgreSQL) havolangizni, `JWT_SECRET` ga uzun maxfiy so'z hamda ixtiyoriy ravishda BotFather'dan olingan `TELEGRAM_BOT_TOKEN` va `TELEGRAM_BOT_USERNAME` ni yozing.

Test ma'lumotlarini bazaga yozish (seed):
```bash
npm run seed
```
Serverni ishga tushirish:
```bash
npm run dev
```

### 2) Frontend sozlash
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```
Sayt `http://localhost:3000` manzilida ochiladi.

### Seed orqali yaratiladigan test akkauntlar
- **Admin:** `admin@nasiya.uz` yoki `+998901000000` / `admin123`
- **Do'konchi (User):** `baraka@nasiya.uz` yoki `+998901000001` / `dokon123`

---

## 6. Skrinshotlar
*(Deploydan keyin telefon va kompyuter ekranidan skrinshotlarni shu yerga qo'shing.)*
