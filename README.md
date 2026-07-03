# Restoran avtomatlashtirish tizimi — DEMO

Restoranlar tarmog'ini boshqarish uchun demo tizim: **backend** (NestJS + Prisma + PostgreSQL +
Redis/BullMQ), **superadmin** paneli (platforma bo'ylab barcha restoranlarni boshqarish) va
**admin** paneli (bitta restoran uchun menyu, buyurtmalar, hisobotlar va h.k.). Afitsiant ilovasi
keyingi bosqichda qo'shiladi — backend unga allaqachon tayyor (`POST /orders`, `GET /menu`,
`GET /tables`, PIN maydonlari).

## Demo rejim (backend hozircha o'chirilgan)

`admin` va `superadmin` panellari hozir **backendga ulanmagan holda** ishlaydi — barcha
so'rovlar (`admin/src/lib/api-client.ts` va `superadmin/src/lib/api-client.ts`) real
tarmoq chaqiruvi o'rniga brauzer xotirasidagi demo ma'lumotlarni qaytaradi
(`admin/src/mocks/db.ts`, `superadmin/src/mocks/db.ts`). Backend jamoasi tomonidan
tayyorlanmoqda; tayyor bo'lgach, shu ikkita `api-client.ts` faylini qayta haqiqiy axios
klientiga almashtirib ulash kifoya.

Demo kirish ma'lumotlari:

| Panel | Telefon | Parol |
|---|---|---|
| Superadmin | `+998901234567` | `demo1234` |
| Admin (Osiyo Taomlari) | `+998907654321` | `demo1234` |

Ishga tushirish uchun Docker/Postgres/Redis shart emas:

```bash
pnpm install
pnpm dev:admin        # http://localhost:5174
pnpm dev:superadmin   # http://localhost:5173
```

`pnpm dev` (backendsiz, faqat ikkita panel) ham xuddi shu ikkalasini parallel ishga tushiradi.
Quyidagi "Ishga tushirish" bo'limi backend ham qo'shilgandan keyingi to'liq oqim uchun.

## Struktura

```
restaurant-system/
├── backend/       NestJS API (port 3000, Swagger: /api/docs)
├── superadmin/    Superadmin paneli (Vite, port 5173)
├── admin/         Restoran admin paneli (Vite, port 5174)
├── docker-compose.yml   PostgreSQL 16 + Redis
└── API_CONTRACT.md      To'liq backend API hujjati
```

## Talablar

- Node.js 20+
- Docker Desktop (yoki alohida o'rnatilgan PostgreSQL 16 / Redis)
- pnpm — `corepack enable` yoki `npm install -g pnpm`

## Ishga tushirish (bir marta)

```bash
# 1. Ma'lumotlar bazasi va Redis'ni ishga tushirish
docker compose up -d

# 2. Barcha workspace paketlarini o'rnatish
pnpm install

# 3. Backend uchun .env sozlash (standart qiymatlar docker-compose bilan mos)
cp .env.example backend/.env
cp superadmin/.env.example superadmin/.env
cp admin/.env.example admin/.env

# 4. Prisma sxemasini bazaga qo'llash
pnpm db:push

# 5. Demo ma'lumotlarni yuklash (superadmin, 2 restoran, menyu, 60 kunlik buyurtmalar tarixi)
pnpm seed

# 6. Barcha uchta xizmatni parallel ishga tushirish
pnpm dev
```

Yoki har birini alohida oynada ishga tushirish uchun: `pnpm dev:backend`, `pnpm dev:superadmin`,
`pnpm dev:admin`.

- Backend: http://localhost:3000 (Swagger: http://localhost:3000/api/docs)
- Superadmin panel: http://localhost:5173
- Admin panel: http://localhost:5174

## Kirish ma'lumotlari

Barcha demo hisoblar uchun parol: **`demo1234`**

| Rol | Telefon |
|---|---|
| Superadmin | `+998901234567` |
| Chinor admini | `pnpm seed` konsol chiqishida ko'rsatiladi |
| Riviera admini | `pnpm seed` konsol chiqishida ko'rsatiladi |
| Afitsiantlar (ism, telefon, PIN) | `pnpm seed` konsol chiqishida ko'rsatiladi |

`pnpm seed` deterministik (belgilangan tasodifiy urug' bilan) ishlaydi — har safar qayta
ishga tushirilganda bir xil telefon raqamlari va PIN kodlar hosil bo'ladi.

## Ko'p restoranli login oqimi

1. `POST /auth/login` (telefon + parol) — superadmin uchun darhol to'liq token qaytadi; admin/
   afitsiant uchun restoran tanlanmagan (`PRE_SELECT`) token qaytadi.
2. `GET /auth/my-restaurants` — foydalanuvchi biriktirilgan restoranlar ro'yxati.
3. `POST /auth/select-restaurant` — tanlangan restoran uchun to'liq (`SCOPED`) token qaytadi;
   shu tokenda `restaurantId` bo'ladi va barcha keyingi so'rovlar shu restoran doirasida
   filtrlanadi (API darajasida — boshqa restoran ma'lumotiga hech qanday yo'l bilan kirib
   bo'lmaydi, ID orqali to'g'ridan-to'g'ri so'ralsa ham `404` qaytadi).

## Muhim eslatma: bu muhitda cheklovlar

Ushbu loyihaning kodi to'liq shu sessiyada yozilgan, lekin build muhitida Docker mavjud emas edi —
shuning uchun backend'ning haqiqiy PostgreSQL/Redis'ga ulanib ishlashi (`docker compose up`,
`pnpm seed`, real login, grafiklarning render bo'lishi) **sizning mashinangizda birinchi marta shu
yerda tekshiriladi**. Kod quyidagilar bilan tekshirildi va tozadan o'tdi:
- `prisma validate` / `prisma generate` (sxema to'g'riligi, bazasiz)
- `tsc --noEmit` va `nest build` (backend, xatosiz)
- `vite build` va `tsc` (superadmin va admin panellar, xatosiz)
- ESLint (barcha uchta paket)

Agar `pnpm seed` yoki `pnpm dev` paytida kutilmagan xatolik chiqsa (masalan, Docker portlari band
bo'lsa), avval `docker compose ps` va `docker compose logs` bilan tekshiring.

## Foydali buyruqlar

```bash
pnpm build             # barcha paketlarni build qilish
pnpm lint               # barcha paketlarda ESLint
pnpm typecheck           # barcha paketlarda TypeScript tekshiruvi
pnpm db:push             # Prisma sxemasini bazaga qayta qo'llash
pnpm seed                # bazani tozalab, demo ma'lumotlarni qayta yuklash
```

Batafsil backend arxitekturasi uchun [backend/README.md](backend/README.md), to'liq API
hujjati uchun [API_CONTRACT.md](API_CONTRACT.md) ga qarang.
