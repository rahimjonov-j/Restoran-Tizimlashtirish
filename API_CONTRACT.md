# API Contract — Afitsiant paneli (Waiter)

Ushbu hujjat faqat **`waiter/`** ilovasi va uning `packages/api-client` qatlami uchun API
kontraktini tasvirlaydi. `admin` va `superadmin` panellari o'zining alohida mock qatlamiga ega
va bu hujjat doirasiga kirmaydi.

Hozircha barcha endpoint'lar `packages/api-client/src/mocks/` ichida MSW (`msw` kutubxonasi)
orqali mock qilingan (`VITE_API_MODE=mock`). Backend tayyor bo'lganda `waiter/.env`da
`VITE_API_MODE=real` qilinadi va `VITE_API_URL` haqiqiy backend manziliga ko'rsatiladi — boshqa
hech qanday frontend kodi o'zgarmaydi. Barcha yo'llar `VITE_API_URL` (standart: `/api`) prefiksi
bilan.

## Autentifikatsiya oqimi

Afitsiant kirishi bitta bosqich: **faqat PIN**. Restoran yoki afitsiant tanlash ekrani yo'q —
qurilma PIN-panelni ko'rsatadi, afitsiant 4 xonali kodini teradi, backend shu PIN orqali
qaysi afitsiant va qaysi restoran ekanini aniqlaydi (PIN barcha restoranlar bo'yicha noyob
bo'lishi shart).

Muvaffaqiyatli PIN login'dan keyingi barcha so'rovlar `Authorization: Bearer <token>` sarlavhasi
bilan yuboriladi. Mock rejimda token shakli `mock-token.<waiterId>.<issuedAt>` — **real backend
buni haqiqiy JWT bilan almashtirishi kerak**, lekin token orqali `waiterId`ni aniqlash printsipi
saqlanishi kerak (masalan JWT payload'ida `sub: waiterId`).

## Endpoint'lar

### `POST /waiter/login`
PIN orqali login.

**Body:** `{ pin }`

**Response `200`:** `{ token, waiter, restaurant: { id, name } }`

**Xatoliklar:**
- `401 INVALID_PIN` — bunday PIN topilmadi. `details.attemptsLeft` — qolgan urinishlar soni.
- `423 LOCKED` — 5 marta ketma-ket noto'g'ri urinishdan keyin 1 daqiqaga bloklanadi (qurilma
  bo'yicha, chunki PIN mos kelmaguncha afitsiant noma'lum). `details.remainingSeconds` — qolgan
  bloklash vaqti (soniyada).

---

### `GET /waiter/tables?restaurantId=`
Zallar va stollar ro'yxati, joriy afitsiant nuqtai nazaridan (`isOwnOrder` shu afitsiantga
tegishli ochiq buyurtmani bildiradi).

**Response `200`:**
```ts
{
  halls: { id, restaurantId, name, sortOrder }[],
  tables: {
    id, hallId, restaurantId, number,
    status: 'FREE' | 'OCCUPIED' | 'BILL_REQUESTED',
    openOrderId: string | null,
    openOrderTotal: number | null,
    isOwnOrder: boolean,
  }[],
}
```

---

### `GET /waiter/menu?restaurantId=`
**Response `200`:**
```ts
{
  categories: { id, restaurantId, name, sortOrder }[],
  items: { id, restaurantId, categoryId, name, description, price, imageUrl, isAvailable }[],
}
```
`isAvailable: false` — stop-listdagi taom (UI'da xira va bosilmaydi qilib ko'rsatiladi).

---

### `GET /orders/:orderId`
Bitta buyurtmaning to'liq holati (Buyurtma detali ekrani uchun).

**Response `200`:** `Order` — quyida.

---

### `POST /orders`
Yangi buyurtma yaratish. **Idempotent**: bir xil `uuid` ikkinchi marta yuborilsa (masalan oflayn
qayta urinish natijasida), backend qayta yaratmasdan **birinchi natijani** qaytarishi shart.

**Body:**
```ts
{
  uuid: string,        // client tomonda crypto.randomUUID() bilan generatsiya qilinadi
  tableId: string,
  items: { menuItemId, quantity, note: string | null, quickNotes: string[] }[],
}
```

**Response `200`:** `Order`

---

### `POST /orders/:orderId/items`
Mavjud (ochiq) buyurtmaga taom qo'shish. Idempotentlik `POST /orders` bilan bir xil qoidada
(`uuid` orqali).

**Body:** `{ uuid, items: [...] }` (shakl `POST /orders`dagi bilan bir xil)

**Response `200`:** `Order` (yangilangan)

---

### `POST /orders/:orderId/request-bill`
Hisob so'rash — buyurtma va tegishli stol holatini `BILL_REQUESTED`ga o'tkazadi. Idempotent.

**Body:** `{ uuid }`

**Response `200`:** `Order` (yangilangan)

---

### `GET /waiter/my-orders?date=today`
Joriy afitsiantning (token orqali aniqlanadi) buyurtmalari. `date=today` — faqat bugungi kun
(server vaqti bo'yicha 00:00dan boshlab).

**Response `200`:** `Order[]` (eng yangisi birinchi)

---

## `Order` obyekti

```ts
{
  id, restaurantId, tableId, tableNumber,
  waiterId, waiterName,
  status: 'OPEN' | 'BILL_REQUESTED' | 'CLOSED',
  total: number,   // so'm, butun son
  createdAt: string,  // ISO 8601
  items: {
    id, menuItemId, menuItemName, unitPrice, quantity,
    note: string | null,
    quickNotes: ('NO_ONION' | 'SPICY' | 'NOT_SPICY' | 'SEPARATE_DISH')[],
    status: 'SENT' | 'PREPARING' | 'READY',
    sentAt: string,
  }[],
}
```

## Real-time yangilanishlar

`packages/api-client`da ikkita interfeys mavjud:

```ts
subscribeToOrderUpdates(cb: (event: { orderId, itemId, itemStatus }) => void): Unsubscribe
subscribeToMenuAvailability(cb: (event: { menuItemId, isAvailable }) => void): Unsubscribe
```

Hozircha mock rejimda bular `setInterval` bilan simulyatsiya qilinadi (taom holati
yuborilgandan 20-60 soniya ichida `SENT → PREPARING → READY`ga avtomatik o'tadi). Real backend
tayyor bo'lganda bu ikki funksiya **socket.io** orqali quyidagi event nomlari bilan
implementatsiya qilinishi kutiladi:

- `order:update` → `{ orderId, itemId, itemStatus }`
- `menu:availability` → `{ menuItemId, isAvailable }`

Frontend kodi bu almashtirishni sezmaydi — faqat `packages/api-client/src/realtime/real-socket.ts`
fayli to'ldiriladi, `subscribeToOrderUpdates`/`subscribeToMenuAvailability` imzosi o'zgarmaydi.

## Idempotentlik — nega muhim

Waiter ilovasi internetsiz ham ishlaydi: yuborilgan buyurtma avval qurilmadagi Dexie
(IndexedDB) navbatiga (`outbox`) yoziladi, keyin serverga jo'natiladi. Agar so'rov ketib,
javob qaytmasdan aloqa uzilsa (yoki ilova yopilib qolsa), keyingi urinishda **bir xil `uuid`**
bilan qayta yuboriladi. Shuning uchun `POST /orders`, `POST /orders/:id/items` va
`POST /orders/:id/request-bill` uchun backend albatta:

1. Kelgan `uuid`ni avval ko'rganini tekshirsin.
2. Ko'rgan bo'lsa — yangi yozuv yaratmasdan, birinchi marta qaytargan natijasini qaytarsin.
3. Ko'rmagan bo'lsa — odatdagidek amalni bajarsin va natijani shu `uuid` bilan bog'lab saqlasin.
