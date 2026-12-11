# Figma maketini chizish qo‘llanmasi (5 ta ekran)

TZ talabi bo‘yicha Figmada kamida **5 ta asosiy ekran** (Desktop `1440px` + Mobile `390px`) bo‘lishi kerak. Saytdagi ranglar va shrift bilan 1:1 mos tushishi uchun quyidagi uslubdan foydalaning.

## 1. Umumiy stil (Design System)
- **Shrift:** `Inter` (Regular 400, Medium 500, Bold 700)
- **Asosiy rang (Primary):** `#16A34A` (yashil)
- **Tugma hover rangi:** `#15803D`
- **Asosiy fon (Kun):** `#FFFFFF` | **Kartochka foni:** `#FFFFFF` | **Chegara:** `#E2E8F0`
- **Asosiy matn:** `#0F172A` | **Ikkinchi darajali matn:** `#64748B`
- **Holat ranglari:** Qizil (`#DC2626` — muddati o‘tgan), Yashil (`#059669` — to‘langan), Sariq (`#D97706` — qisman)

## 2. Chiziladigan 5 ta ekran (Desktop + Mobile)

1. **Bosh sahifa (`/`):**
   - Yuqori panel: Logotip (`Nasiya Daftar`), `Tun rejimi` tugmasi, `Kirish`, `Ro‘yxatdan o‘tish`.
   - Asosiy qism: Sarlavha (`Nasiya Daftar`), qisqa izoh, `Boshlash` va `Kirish` tugmalari.
   - Pastki blok: `Asosiy imkoniyatlar` 4 ta qator ro‘yxat.

2. **Kirish va Ro‘yxatdan o‘tish (`/login`, `/register`):**
   - Markazda oq kartochka (`max-w: 448px`).
   - Ro‘yxatdan o‘tish: `Ismingiz`, `Do‘kon nomi`, `Email`, `Telefon raqam`, `Parol` + `Davom etish` tugmasi -> 2-ekrancha: 6 xonali email tasdiqlash kodi.

3. **Do‘konchi kabineti (`/dashboard`):**
   - 4 ta statistika kartochkasi (`Jami qolgan qarz`, `Qarzdor mijozlar`, `Muddati o‘tgan`, `Jami mijozlar`).
   - Telegram bot holati qatori (`Ulangan` / `Telegramga ulash`).
   - Qidiruv maydoni, 4 ta filtr tugmasi (`Hammasi`, `Qarzi borlar`, `Muddati o‘tgan`, `To‘langan`), `+ Yangi mijoz` tugmasi.
   - Jadval (Desktop) / Kartochkalar (Mobile) + har bir qatorda `+ Qarz` va `Ochish` tugmasi + sahifalash (`Oldingi` / `Keyingi`).

4. **Mijoz kartochkasi (`/customers/[id]`):**
   - Mijoz ismi, telefoni, `Telegramdan eslatish` va `+ Qarz yozish` tugmalari.
   - 3 ta karta: `Qolgan umumiy qarz`, `Jami to‘langan`, `Mijoz Telegrami`.
   - Qarzlar ro‘yxati: mahsulot nomi, status nishoni, summa, muddat va `To‘lov` / `Tahrir` / `O‘chirish` tugmalari.

5. **Admin panel (`/admin`):**
   - 4 ta umumiy statistika kartasi (`Jami do‘konlar`, `Faol akkauntlar`, `Jami mijozlar`, `Umumiy qolgan qarz`).
   - Qidiruv + do‘konchilar jadvali (`Bloklash` / `Faollashtirish`, `O‘chirish` tugmalari).

Maketni chizib bo‘lgach, Figma’da **Share -> Copy link** qilib [README.md](../README.md) boshiga qo‘ying.
