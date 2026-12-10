# Internetga joylash (Deploy) qo‘llanmasi

Saytni ommaviy havola bilan ochish uchun **Backend**ni Render’ga, **Frontend**ni esa Vercel’ga joylashtiramiz (PostgreSQL allaqachon Render’da turibdi).

> **Muhim:** Deploy qilishdan oldin chatda ko‘ringan 3 ta kalitni yangilang (Render DB paroli, `@BotFather` `/revoke` tokeni, Gmail App Password) va yangilarini faqat Render/Vercel sozlamalariga kiriting.

---

## 1. Backendni Render’ga qo‘yish
1. [render.com](https://render.com) ga GitHub (`Bauntyme`) orqali kiring.
2. **New + -> Web Service** (yoki **Blueprint** — `render.yaml` avtomatik o‘qiladi) ni tanlang va `NASIYA-DAFTAR` repozitoriysini ulang.
3. Agar qo‘lda sozlasangiz:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. **Environment Variables** bo‘limiga quyidagilarni kiriting:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = Render PostgreSQL **Internal Database URL** (yoki External URL)
   - `JWT_SECRET` = uzun tasodifiy matn
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = Vercel’dan oladigan URL (masalan `https://nasiya-daftar.vercel.app`)
   - `FRONTEND_URL` = xuddi o‘sha Vercel URL
   - `SMTP_HOST` = `smtp.gmail.com`
   - `SMTP_PORT` = `587`
   - `SMTP_USER` = Gmail manzilingiz
   - `SMTP_PASS` = yangi Gmail App Password
   - `SMTP_FROM` = `Nasiya Daftar <sizning_gmail>`
   - `TELEGRAM_BOT_TOKEN` = yangi bot token
   - `TELEGRAM_BOT_USERNAME` = `nasiya_daftar_demo_bot`
5. Deploy bo‘lgach, `https://nasiya-daftar-api.onrender.com/api/health` ni ochib `{"status":"ok"}` qaytishini tekshiring.

---

## 2. Frontendni Vercel’ga qo‘yish
1. [vercel.com](https://vercel.com) ga GitHub (`Bauntyme`) orqali kiring.
2. **Add New -> Project** -> `NASIYA-DAFTAR` ni tanlang.
3. **Root Directory** ni `Edit` qilib **`frontend`** deb tanlang (muhim!).
4. **Environment Variables** ga ikkala o‘zgaruvchini qo‘shing:
   - `NEXT_PUBLIC_API_URL` = `https://SIZNING-BACKEND-URL.onrender.com/api`
   - `API_URL` = `https://SIZNING-BACKEND-URL.onrender.com/api`
5. **Deploy** bosing. Tayyor URL chiqqach, uni Render’dagi `CLIENT_URL` va `FRONTEND_URL` ga ham yozib Render’ni bitta qayta deploy qiling (CORS ishlashi uchun).

---

## 3. Deploydan keyingi tekshiruv
- Render shell’da (yoki lokaldan yangi URL bilan) bir marta `npm run seed` yurgizib test akkauntlar borligini tekshiring.
- Jonli saytda kirish, mijoz/qarz qo‘shish, Telegram eslatma va admin panelni sinab ko‘ring.
- Ommaviy havolalarni [README.md](../README.md) boshiga yozib qo‘ying.
