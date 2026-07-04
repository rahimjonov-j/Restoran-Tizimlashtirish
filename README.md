# Restoran avtomatlashtirish tizimi — DEMO

Restoranlar tarmog'ini boshqarish uchun demo tizim: **superadmin** paneli (platforma bo'ylab
barcha restoranlarni boshqarish), **admin** paneli (bitta restoran uchun menyu, buyurtmalar,
hisobotlar va h.k.) va **afitsiant paneli** — kunlik buyurtmalar uchun mobile-first PWA.

## Demo rejim (backendsiz)

Barcha uchta panel hozircha **backendga ulanmagan holda**, to'liq mock ma'lumotlar bilan
ishlaydi:

- `admin` va `superadmin` — o'zining alohida `src/lib/api-client.ts` (fake adapter) va
  `src/mocks/db.ts` orqali.
- `waiter` — umumiy `packages/api-client` workspace paketi orqali, MSW yordamida.

Backend alohida jamoa tomonidan yoziladi. Har bir panel uchun kerakli endpoint'lar
`API_CONTRACT.md`da hujjatlashtirilgan (hozircha faqat waiter endpoint'lari). Backend tayyor
bo'lganda tegishli `.env`larda API rejimi almashtiriladi — boshqa frontend kodi o'zgarmaydi.

```bash
pnpm install
pnpm dev              # superadmin + admin + waiter, hammasi parallel
```

Yoki alohida:

```bash
pnpm dev:superadmin   # http://localhost:5173
pnpm dev:admin        # http://localhost:5174
pnpm dev:waiter       # http://localhost:5175
```

## Struktura

```
restaurant-system/
├── superadmin/           Superadmin paneli (Vite, port 5173)
├── admin/                Restoran admin paneli (Vite, port 5174)
├── waiter/                Afitsiant PWA (Vite, port 5175, mobile-first)
├── packages/
│   └── api-client/        Waiter uchun umumiy API/mock qatlami (MSW)
└── API_CONTRACT.md         Waiter endpoint'lari hujjati
```

## Talablar

- Node.js 20+
- pnpm — `corepack enable` yoki `npm install -g pnpm`

Docker/PostgreSQL/Redis **hozircha kerak emas** — barcha panellar mock ma'lumotlar bilan ishlaydi.

## Demo kirish ma'lumotlari

| Panel | Login | Parol/PIN |
|---|---|---|
| Superadmin | `+998901234567` | `demo1234` |
| Admin (Osiyo Taomlari) | `+998907654321` | `demo1234` |
| Afitsiant — Aziz Karimov (Osiyo Taomlari) | — | PIN `1111` |
| Afitsiant — Dilnoza Yusupova (Osiyo Taomlari) | — | PIN `2222` |
| Afitsiant — Nodira Egamova (Zarafshon Restorani) | — | PIN `4444` |

To'liq afitsiantlar ro'yxati va oflayn rejimni sinash bo'yicha ko'rsatma:
[waiter/README.md](waiter/README.md).

## Foydali buyruqlar

```bash
pnpm build            # barcha paketlarni build qilish
pnpm lint             # barcha paketlarda ESLint
pnpm typecheck        # barcha paketlarda TypeScript tekshiruvi
```

Batafsil API hujjati (waiter endpoint'lari) uchun [API_CONTRACT.md](API_CONTRACT.md) ga qarang.
