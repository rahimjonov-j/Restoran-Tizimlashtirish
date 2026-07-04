# Afitsiant paneli (Waiter PWA)

Restoran afitsiantlari uchun mobile-first PWA. Hozircha **backendsiz, to'liq mock rejimda**
ishlaydi — barcha API so'rovlari `packages/api-client` orqali MSW yoki in-process mock
resolverlar bilan qaytariladi.

## Ishga tushirish

```bash
pnpm install
pnpm dev:waiter        # http://localhost:5175
```

Yoki repo ildizidan `pnpm dev` — bu superadmin, admin va waiter'ni parallel ishga tushiradi.

Ilova **faqat telefon uchun** mo'ljallangan (max-width: 480px). Brauzerda DevTools orqali
mobil qurilma emulyatsiyasini yoqing (masalan, iPhone 14 Pro, 390×844).

## Demo kirish (PIN kodlar)

Birinchi ekranda restoran tanlanadi, keyin afitsiant, keyin 4 xonali PIN:

| Restoran | Afitsiant | PIN |
|---|---|---|
| Osiyo Taomlari | Aziz Karimov | `1111` |
| Osiyo Taomlari | Dilnoza Yusupova | `2222` |
| Osiyo Taomlari | Bekzod Rashidov | `3333` |
| Zarafshon Restorani | Nodira Egamova | `4444` |
| Zarafshon Restorani | Sardor Toshev | `5555` |

5 marta noto'g'ri PIN kiritilsa, 1 daqiqaga bloklanadi.

## Oflayn rejimni sinash

1. Sozlamalar (⚙️, Stollar ekranining yuqori o'ng burchagida) → **"Oflayn simulyatsiya (dev)"** ni yoqing.
2. Yuqoridagi ulanish chizig'i qizilga o'zgaradi.
3. Bo'sh stolga kirib, taom qo'shib, "JO'NATISH" ni bosing — buyurtma darhol "Yuborildi" ko'rinadi,
   lekin stollar ekranida o'sha stol **"Kutilmoqda"** deb ko'rinadi (server hali xabardor emas).
4. Sozlamalarda oflayn simulyatsiyani o'chiring — bir necha soniya ichida buyurtma avtomatik
   jo'natiladi va stol holati yangilanadi (dublikatsiz — client tomonda generatsiya qilingan
   UUID orqali idempotentlik ta'minlangan).

Ilova to'liq internetsiz ham ochiladi (Workbox app-shell keshlash) va oxirgi ko'rilgan
menyu/stollar ma'lumotlari IndexedDB'dan ko'rsatiladi.

## Backend ulanganda

`.env` faylida (`.env.example`dan nusxa oling):

```
VITE_API_MODE=real
VITE_API_URL=https://your-backend/api
```

`VITE_API_MODE=mock` bo'lganda `VITE_MOCK_TRANSPORT` orqali ikkita mock transport tanlanadi:
- `msw` (standart, `pnpm dev` uchun) — haqiqiy Service Worker orqali tarmoq so'rovlarini ushlaydi.
- `inline` — hech qanday Service Worker ro'yxatdan o'tkazmasdan, resolverlarni to'g'ridan-to'g'ri
  chaqiradi. Bu productionda PWA o'rnatilishini (Lighthouse) tekshirishda ishlatiladi, chunki
  MSW'ning o'z Service Worker'i va Workbox'ning app-shell Service Worker'i bitta `/` scope'ni
  bo'lishib ololmaydi.

Real backend tayyor bo'lganda faqat `VITE_API_MODE=real` qilinadi — boshqa hech qanday UI kodi
o'zgarmaydi. Kerakli endpoint'lar ro'yxati uchun repo ildizidagi `API_CONTRACT.md`ga qarang.

## Texnologiyalar

React 18 + TypeScript + Vite + vite-plugin-pwa (Workbox), TanStack Query (+ Dexie orqali
IndexedDB'da persistent cache), Zustand, Dexie (oflayn buyurtma navbati/outbox), MSW,
react-i18next (uz/ru), React Router v7, Tailwind CSS (custom, shadcn ishlatilmagan),
framer-motion.

## Lighthouse / PWA tekshiruvi

```bash
VITE_MOCK_TRANSPORT=inline pnpm build
pnpm preview
```

Keyin Chrome DevTools → Lighthouse → Mobile → "Progressive Web App" va "Performance"
kategoriyalarini tekshiring.
