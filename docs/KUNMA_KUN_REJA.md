# 3 haftalik kunma-kun reja va topshirish chek-listi

TZdagi barcha bosqichlar bo‘yicha bajarilgan (`[x]`) va siz yakunlashingiz kerak bo‘lgan (`[ ]`) ishlar ro‘yxati.

---

## 1-hafta — G‘oya, dizayn va asosiy poydevor

### 1–2-kun (Start)
- [x] Mavzu tanlandi: **№4 — Do‘konlar uchun nasiya (qarz) hisobi («Nasiya Daftar»)**
- [x] Muammo, maqsadli auditoriya, qiymat taklifi, monetizatsiya va birinchi mijoz kanallari [README.md](../README.md) ga yozildi
- [ ] **Real 3–5 ta do‘konchi bilan mini-intervyu o‘tkazib**, xulosalarini [README.md](../README.md) ga yozing

### 3–4-kun (Figma va GitHub)
- [x] GitHub repozitoriy ochildi (`https://github.com/Bauntyme/NASIYA-DAFTAR`) va `.gitignore` sozlandi
- [x] Figma uchun aniq 5 ta ekran chizmasi tayyorlandi ([FIGMA_QOLANMA.md](./FIGMA_QOLANMA.md))
- [x] **Figma’da 5 ta ekran (Desktop + Mobile)** chizildi va havolasi [README.md](../README.md) ga qo‘yildi (`https://www.figma.com/design/RO5ZvVcvRt8aYGvszdsxos`)

### 5–7-kun (Chekpoint 1: DB, API va asosiy sahifalar)
- [x] PostgreSQL (Render) bazasi ulandi va 4 ta bog‘liq jadval yaratildi (`users`, `email_verifications`, `customers`, `debts`)
- [x] Test ma’lumotlar (`npm run seed`) yozildi
- [x] Express REST API (`route / controller / service` + markaziy `errorMiddleware`) qurildi
- [x] Next.js App Router sahifalari, Tailwind custom tema (`primary: #2563EB`) va `Tun / Kun` rejimi tayyorlandi

---

## 2-hafta — Auth, asosiy CRUD va Telegram bot (Chekpoint 2)

### 8–10-kun
- [x] Ro‘yxatdan o‘tish: avval emailga 6 xonali kod / havola (`POST /api/auth/request-code` + `POST /api/auth/verify-register`), tasdiqlangach akkaunt yaratiladi
- [x] Kirish (`POST /api/auth/login` — email yoki telefon orqali), JWT token, `bcryptjs` parol xeshlash, 2 ta rol (`user`, `admin`)
- [x] Himoyalangan SSR sahifalar (`/dashboard`, `/customers/[id]`, `/admin`)
- [x] Asosiy CRUD end-to-end: mijoz va qarz yaratish, ko‘rish, to‘lov kiritish, tahrirlash, o‘chirish
- [x] Qidiruv, holat filtri (`Hammasi`, `Qarzi borlar`, `Muddati o‘tgan`, `To‘langan`) va pagination

### 11–14-kun
- [x] Admin panel (`/admin`) — barcha do‘konlarni ko‘rish, qidirish, bloklash/faollashtirish, o‘chirish
- [x] Telegram bot (`@nasiya_daftar_demo_bot`) ulandi: `/start`, `/qarzdorlar`, `/qarzim` va saytdan «Telegramdan eslatish» tugmasi
- [x] Avtotestlar (`npm test` — `backend/tests/app.test.js`) va Render deploy konfiguratsiyasi (`render.yaml`) qo‘shildi
- [x] GitHub’da feature branchlar va 2 ta Pull Request bajarildi

---

## 2,5 hafta — Feature freeze va Deploy

### 15–17-kun
- [ ] Backendni **Render** ga, frontendni **Vercel** ga deploy qiling ([DEPLOY_QOLANMA.md](./DEPLOY_QOLANMA.md))
- [ ] Ommaviy havolalarni (`Frontend`, `Backend`) va sayt skrinshotlarini [README.md](../README.md) ga qo‘ying
- [ ] **Xavfsizlik:** Chatda ko‘ringan 3 ta kalitni yangilang (Render DB paroli, `@BotFather` `/revoke`, Gmail App Password)

---

## Oxirgi 3–4 kun — Demo-kunga tayyorgarlik

### 18–21-kun
- [ ] Telefon (360px+) va noutbukda asosiy ssenariyni boshidan oxirigacha tekshiring
- [ ] 5–7 slaydli prezentatsiya tayyorlang ([DEMO_DAY_PREZENTATSIYA.md](./DEMO_DAY_PREZENTATSIYA.md))
- [ ] Zaxira demo video yozib oling (internet o‘chib qolishi ehtimoli uchun)
- [ ] Mehmonlar uchun jonli sayt havolasiga QR-kod tayyorlang
- [ ] Chiqishni kamida **2 marta** soatga qarab (5–7 daqiqa) repetitsiya qiling

---

## Yakuniy topshirish chek-listi (TZ 11-bo‘lim)
- [ ] Ishlayotgan ommaviy havola (frontend + backend + DB)
- [x] GitHub repozitoriy (kommitlar, 2 ta PR, README)
- [x] Figma maketlar havolasi README’da (`https://www.figma.com/design/RO5ZvVcvRt8aYGvszdsxos`)
- [x] Telegram bot ishlaydi va havolasi README’da
- [x] Test user (`baraka@nasiya.uz` / `dokon123`) va admin (`admin@nasiya.uz` / `admin123`) akkauntlari ma’lumotlari bilan tayyor
- [x] Kod va Git tarixida parol/token yo‘q
- [ ] Asosiy ssenariy telefon va noutbukda tekshirilgan
- [ ] 3–5 ta do‘konchi bilan mini-intervyu o‘tkazilgan va yozilgan
- [ ] Prezentatsiya va zaxira video tayyor, kamida 2 marta repetitsiya qilingan
