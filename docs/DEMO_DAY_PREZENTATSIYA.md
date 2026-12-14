# Demo-kun taqdimoti va himoya qo‘llanmasi (5–7 daqiqa)

> Eslatma: Demo-kunda taqdimot **jonli deploy havolasida** ko‘rsatiladi (`localhost` da emas). Internet uzilib qolsa, oldindan yozilgan zaxira videoni qo‘yasiz.

---

## Slaydlar tuzilmasi (6 ta slayd)

1. **1-slayd (Sarlavha):** Nasiya Daftar — Kichik do‘konlar uchun qarz hisobi + Telegram eslatmalar (ismingiz va QR-kod).
2. **2-slayd (Muammo):** Mahalla do‘konlari qarzni qog‘oz daftarda yozadi (yo‘qoladi, hisob chalkashadi, eslatish noqulay).
3. **3-slayd (Intervyu va Yechim):** 3–5 ta do‘konchi bilan suhbat xulosasi + 1 gaplik qiymat taklifi.
4. **4-slayd (Jonli Demo):** Bu slaydda prezentatsiyani yig‘ib, brauzerda jonli saytni ko‘rsatasiz.
5. **5-slayd (Texnik arxitektura):** Stek (Next.js, Tailwind, Express, PostgreSQL, Telegram Bot), 4 ta jadval sxemasi, qabul qilgan bitta muhim texnik qaroringiz.
6. **6-slayd (Kelajak va Monetizatsiya):** Birinchi foydalanuvchilarni topish kanallari + oylik obuna modeli.

---

## 5 daqiqalik chiqish matni

### 1. Muammo (1 daqiqa)
*«Assalomu alaykum! Uyingiz oldidagi kichik oziq-ovqat do‘konlarida xaridorlar ko‘p narsani nasiyaga oladi, do‘konchi esa buni qog‘oz daftarga yozadi. Daftar yo‘qolishi yoki suv tegishi mumkin, oy oxirida kimdan qancha qolganini sanash qiyin, xaridorga esa "qarzingizni bering" deb qo‘ng‘iroq qilish noqulay.»*

### 2. Yechim va intervyular (1 daqiqa)
*«Men mahalladagi `[N]` ta do‘konchi bilan gaplashdim — hammasi murakkab Excel emas, telefonda tez qarz yozadigan va Telegramdan eslatma yuboradigan oddiy dastur kerakligini aytdi. Shuning uchun **Nasiya Daftar** ni yaratdim — bu telefonda ishlaydigan elektron qarz daftari va Telegram eslatma tizimi.»*

### 3. Jonli demo (3 daqiqa)
Brauzerda oldindan tayyor sahifada ko‘rsating:
1. **Kirish / Ro‘yxatdan o‘tish:** Email tasdiqlash kodi bilan ro‘yxatdan o‘tish (yoki tayyor `baraka@nasiya.uz` bilan kirish) va `Tun / Kun` rejimini ko‘rsatish.
2. **Asosiy funksiya (CRUD):** `+ Yangi mijoz` orqali mijoz va uning birinchi qarzini qo‘shish -> qidiruv va `Muddati o‘tgan` filtrini ko‘rsatish -> mijoz ichiga kirib `To‘lov` kiritish.
3. **Telegram bot:** `Telegramdan eslatish` tugmasini bosib, telefonda/kompyuterda Telegramga haqiqiy xabar kelganini ko‘rsatish (va botda `/qarzdorlar` buyrug‘ini ishlatish).
4. **Admin panel:** `admin@nasiya.uz` bilan kirib `/admin` da do‘konchilar ro‘yxati, umumiy qarz statistikasi va bloklash/faollashtirishni ko‘rsatish.

### 4. Texnika (1 daqiqa)
*«Frontend Next.js App Router va Tailwind CSS da yozildi. Backend Node.js + Express’da `route -> controller -> service` tartibida, baza esa PostgreSQL’da 4 ta bog‘liq jadvaldan iborat (`users`, `email_verifications`, `customers`, `debts`).*  
*Bitta muhim qarorim: bazamiz chet el serverida bo‘lgani uchun sahifalar sekin ochilayotgan edi — ortiqcha ketma-ket so‘rovlarni `Promise.all` ga o‘tkazib, SSR sahifada 2 ta API so‘rovini 1 taga qisqartirdik va yuklanishni bir necha baravar tezlashtirdik.»*

### 5. Keyingi qadamlar va monetizatsiya (1 daqiqa)
*«Birinchi mijozlarni yaqin mahalla do‘konlariga shaxsan kirib va tadbirkorlar Telegram guruhlari orqali topamiz. Monetizatsiya: 30 ta mijozgacha bepul, cheksiz mijoz va avtomatik eslatmalar uchun oyiga 49 000 so‘m obuna.»*

---

## Ustoz so‘rashi mumkin bo‘lgan savollar va javoblar

- **Nega parollarni ochiq saqlamadingiz?** — `bcryptjs` bilan xeshlanadi, JWT token bilan tekshiriladi, barcha maxfiy kalitlar `.env` da.
- **Ro‘yxatdan o‘tishda email tasdiqlash qanday ishlaydi?** — Avval `email_verifications` jadvaliga 6 xonali kodning `bcryptjs` xeshi 10 daqiqaga yoziladi va `nodemailer` (Gmail SMTP) orqali xat boradi. Faqat kod tasdiqlangandan keyin `users` jadvaliga akkaunt qo‘shiladi.
- **Oddiy foydalanuvchi `/admin` ga kira oladimi?** — Yo‘q, ham backendda `requireRole('admin')`, ham Next.js server sahifasida `res.status === 403` tekshiruvi `/dashboard` ga qaytarib yuboradi.
- **Tun/Kun rejimi qanday yasalgan?** — `tailwind.config.js` da `darkMode: 'class'` yoqilgan, `ThemeToggle.js` esa `<html>` tegiga `dark` klassini qo‘shadi va `localStorage` da saqlaydi.
