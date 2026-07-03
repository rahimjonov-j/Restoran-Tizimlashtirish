# Restaurant System — API Contract

Base URL (dev): `http://localhost:3000`. Interactive Swagger docs: `http://localhost:3000/api/docs`.

All endpoints except `POST /auth/login` and `POST /auth/refresh` require `Authorization: Bearer <accessToken>`.
Guard chain: `JwtAuthGuard` → `RolesGuard` → `RestaurantScopeGuard` (in that order, applied globally).

**Tenant isolation**: every "restaurant-scoped" endpoint below is automatically filtered to the
caller's `restaurantId` (embedded in their JWT after `/auth/select-restaurant`). A request for
another restaurant's resource by ID returns `404 Not Found`, never `403` and never leaks data.
Money fields are integers (whole so'm, no decimals). All IDs are UUID strings. Timestamps are ISO 8601.

---

## Auth — `/auth`

### `POST /auth/login`
Public. Body: `{ phone: string /* +998XXXXXXXXX */, password: string /* min 6 */ }`

Response `200`:
```ts
{
  accessToken: string;
  refreshToken: string;
  phase: 'PRE_SELECT' | 'SCOPED';  // SCOPED immediately for SUPERADMIN; PRE_SELECT for ADMIN/WAITER
  user: { id: string; name: string; phone: string; role: 'SUPERADMIN' | 'ADMIN' | 'WAITER' };
}
```
`401` invalid phone/password. `403` if the account is blocked.

### `POST /auth/refresh`
Public (but requires a valid refresh token). Body: `{ refreshToken: string }`
Re-verifies the user isn't blocked and (if `SCOPED`) the restaurant isn't blocked before reissuing.

Response `200`: `{ accessToken: string; refreshToken: string; phase: 'PRE_SELECT' | 'SCOPED' }`

### `GET /auth/me`
Requires auth (any phase). Response: `{ id: string; name: string; phone: string; role: string }`

### `GET /auth/my-restaurants`
Requires auth (any phase). Lists restaurants the current user is linked to (ADMIN/WAITER).

Response: `{ id: string; name: string; address: string; status: 'ACTIVE'|'BLOCKED'; tariff: string }[]`

### `POST /auth/select-restaurant`
Requires auth. Body: `{ restaurantId: string }`. Exchanges a PRE_SELECT (or another SCOPED) token
for a restaurant-scoped token. `403` if the user has no link to that restaurant, or it's blocked.

Response `200`:
```ts
{ accessToken: string; refreshToken: string; phase: 'SCOPED'; restaurant: { id: string; name: string } }
```

---

# Backend Contract — Unit 3A (Restaurant Setup Modules)

Covers: `categories`, `menu`, `stations`, `halls`, `tables`, `waiters`, `discounts`, `expenses`.

All endpoints below require a valid `Authorization: Bearer <accessToken>` with a **SCOPED**-phase
token (i.e. the caller has already called `POST /auth/select-restaurant`). All reads/writes are
automatically filtered to the caller's `restaurantId` by the global `RestaurantScopeGuard` — no
`restaurantId` is ever accepted in a request body. Cross-tenant access to another restaurant's
resource by ID returns `404 Not Found` (not `403`), matching the tenant-isolation behavior of
`TenantScopedService`.

Money fields (`price`, `amount`, `value`) are integers — whole so'm, no decimals. All IDs are UUID
strings. Timestamps are ISO 8601 strings.

---

## 1. Categories — `/categories`

Role required: `ADMIN` (all endpoints).

### `GET /categories`
List categories for the current restaurant, ordered by `sortOrder` ascending.

Response: `200 OK` — `Category[]`
```
{
  id: string;
  restaurantId: string;
  name: string;
  sortOrder: number;
}[]
```

### `POST /categories`
Request body:
```
{
  name: string;          // required, min length 1
  sortOrder?: number;    // optional, integer, default 0
}
```
Response: `201 Created` — single `Category` (shape above).

### `PATCH /categories/:id`
Request body (all optional): `{ name?: string; sortOrder?: number }`
Response: `200 OK` — updated `Category`. `404` if `:id` doesn't belong to this restaurant.

### `DELETE /categories/:id`
Response: `200 OK` — the deleted `Category`. `404` if not found in this restaurant.

---

## 2. Menu — `/menu`

`MenuItem` model.

### `GET /menu`
Role required: `ADMIN`, `WAITER`.
List all menu items for the restaurant, including `category` and `station` (id + name only).

Response: `200 OK`
```
{
  id: string;
  restaurantId: string;
  categoryId: string;
  stationId: string;
  name: string;
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
  category: { id: string; name: string };
  station: { id: string; name: string };
}[]
```

### `POST /menu`
Role required: `ADMIN`.
Request body:
```
{
  name: string;             // required, min length 1
  price: number;            // required, integer >= 0
  categoryId: string;       // required, UUID — must belong to this restaurant (404 if not)
  stationId: string;        // required, UUID — must belong to this restaurant (404 if not)
  imageUrl?: string;
  isAvailable?: boolean;    // default true
}
```
Response: `201 Created` — `MenuItem` with `category`/`station` included (shape as in GET).

### `PATCH /menu/:id`
Role required: `ADMIN`. Full edit — any subset of the `POST` fields. If `categoryId`/`stationId`
are provided, they are re-validated against this restaurant (`404` otherwise).
Response: `200 OK` — updated `MenuItem` (with `category`/`station` included).

### `PATCH /menu/:id/availability`
Role required: `ADMIN`. Stop-list toggle.
Request body: `{ isAvailable: boolean }`
Response: `200 OK` — updated `MenuItem` (with `category`/`station` included).

### `DELETE /menu/:id`
Role required: `ADMIN`.
Response: `200 OK` — the deleted `MenuItem`.

---

## 3. Stations — `/stations`

Role required: `ADMIN` (all endpoints).

### `GET /stations`
Response: `200 OK`
```
{
  id: string;
  restaurantId: string;
  name: string;
  printerIp: string | null;
  printerPort: number | null;
  isActive: boolean;
}[]
```

### `POST /stations`
Request body:
```
{
  name: string;            // required, min length 1
  printerIp?: string;
  printerPort?: number;    // integer, 1-65535
  isActive?: boolean;      // default true
}
```
Response: `201 Created` — `Station` (shape above).

### `PATCH /stations/:id`
Request body: any optional subset of the `POST` fields.
Response: `200 OK` — updated `Station`.

### `DELETE /stations/:id`
Response: `200 OK` — the deleted `Station`.

---

## 4. Halls — `/halls`

Role required: `ADMIN` (all endpoints).

### `GET /halls`
Response: `200 OK`
```
{ id: string; restaurantId: string; name: string }[]
```

### `POST /halls`
Request body: `{ name: string }` (required, min length 1)
Response: `201 Created` — `Hall`.

### `PATCH /halls/:id`
Request body: `{ name?: string }`
Response: `200 OK` — updated `Hall`.

### `DELETE /halls/:id`
Response: `200 OK` — the deleted `Hall`.

---

## 5. Tables — `/tables`

`Table` model. `status` enum values: `FREE`, `OCCUPIED`, `BILL_REQUESTED`.

### `GET /tables`
Role required: `ADMIN`, `WAITER`.
Includes `hall` (id + name).
Response: `200 OK`
```
{
  id: string;
  hallId: string;
  restaurantId: string;
  number: number;
  status: 'FREE' | 'OCCUPIED' | 'BILL_REQUESTED';
  hall: { id: string; name: string };
}[]
```

### `POST /tables`
Role required: `ADMIN`.
Request body:
```
{
  hallId: string;   // required, UUID — must belong to this restaurant (404 if not)
  number: number;   // required, integer >= 1
}
```
`restaurantId` is derived server-side from the caller's tenant context (not accepted from the
client). New tables default to `status: FREE`.
Response: `201 Created` — `Table` (with `hall` included, shape as in GET).

### `PATCH /tables/:id`
Role required: `ADMIN`.
Request body (all optional):
```
{
  number?: number;
  status?: 'FREE' | 'OCCUPIED' | 'BILL_REQUESTED';
  hallId?: string;   // if provided, re-validated to belong to this restaurant (404 if not)
}
```
Response: `200 OK` — updated `Table` (with `hall` included).

### `DELETE /tables/:id`
Role required: `ADMIN`.
Response: `200 OK` — the deleted `Table`.

---

## 6. Waiters — `/waiters`

Role required: `ADMIN` (all endpoints). Waiters are `User` rows with `role: WAITER`, linked to the
restaurant via `UserRestaurant`. Passwords/PINs are bcrypt-hashed; plaintext PIN is only ever
returned once, from `reset-pin`.

### `GET /waiters`
Response: `200 OK`
```
{
  id: string;
  name: string;
  phone: string;
  isBlocked: boolean;
}[]
```

### `POST /waiters`
Request body:
```
{
  name: string;      // required, min length 1
  phone: string;      // required, format +998XXXXXXXXX
  password: string;   // required, min length 6
  pin: string;        // required, exactly 4 digits, e.g. "1234"
}
```
Behavior: `409 Conflict` if `phone` is already used by any user (global unique constraint).
Response: `201 Created`
```
{ id: string; name: string; phone: string; isBlocked: boolean }
```

### `PATCH /waiters/:id/block`
Blocks the waiter (`isBlocked = true`). `404` if `:id` is not a WAITER linked to this restaurant.
Response: `200 OK` — `{ id: string; name: string; phone: string; isBlocked: boolean }`

### `PATCH /waiters/:id/unblock`
Unblocks the waiter (`isBlocked = false`). Same ownership check as `block`.
Response: `200 OK` — `{ id: string; name: string; phone: string; isBlocked: boolean }`

### `POST /waiters/:id/reset-pin`
Generates a new random 4-digit PIN, hashes and stores it, and returns the plaintext PIN once
(no other delivery channel exists in this demo). Same ownership check as `block`.
Response: `200 OK` — `{ pin: string }` (4-digit string, e.g. `"4821"`)

---

## 7. Discounts — `/discounts`

Role required: `ADMIN` (all endpoints). `Discount` model.
`type` enum values: `PERCENT`, `AMOUNT`. `target` enum values: `ITEM`, `ORDER`.

Coupling rule (enforced by DTO validation on both create and update): if `target === 'ITEM'`,
`menuItemId` is required and must be a UUID; if `target === 'ORDER'`, `menuItemId` must be
omitted/null (sending it is a validation error). On update, if `target` is changed to `'ORDER'`,
the server force-nulls `menuItemId` server-side regardless of what was sent.

### `GET /discounts`
Response: `200 OK`
```
{
  id: string;
  restaurantId: string;
  type: 'PERCENT' | 'AMOUNT';
  value: number;
  target: 'ITEM' | 'ORDER';
  menuItemId: string | null;
  validFrom: string;   // ISO date
  validTo: string;     // ISO date
  isActive: boolean;
}[]
```

### `POST /discounts`
Request body:
```
{
  type: 'PERCENT' | 'AMOUNT';    // required
  value: number;                  // required, integer >= 0 (percent 0-100, or flat so'm amount)
  target: 'ITEM' | 'ORDER';       // required
  menuItemId?: string;            // required iff target=ITEM; omit/null iff target=ORDER
  validFrom: string;              // required, ISO date string
  validTo: string;                // required, ISO date string
  isActive?: boolean;             // default true
}
```
Response: `201 Created` — `Discount` (shape above).

### `PATCH /discounts/:id`
Request body: any optional subset of the `POST` fields (same coupling rule applies whenever
`menuItemId` and/or `target` are present in the request).
Response: `200 OK` — updated `Discount`.

### `DELETE /discounts/:id`
Response: `200 OK` — the deleted `Discount`.

---

## 8. Expenses — `/expenses`

Role required: `ADMIN` (all endpoints). `Expense` model.

### `GET /expenses?from=<ISO date>&to=<ISO date>`
Both query params optional; filters on `date` (`from` = `date >= from`, `to` = `date <= to`).
Response: `200 OK`
```
{
  id: string;
  restaurantId: string;
  amount: number;
  category: string;
  note: string | null;
  date: string;   // ISO date
}[]
```

### `POST /expenses`
Request body:
```
{
  amount: number;      // required, integer >= 0
  category: string;    // required, min length 1
  note?: string;
  date: string;         // required, ISO date string
}
```
Response: `201 Created` — `Expense` (shape above).

### `PATCH /expenses/:id`
Request body: any optional subset of the `POST` fields.
Response: `200 OK` — updated `Expense`.

### `DELETE /expenses/:id`
Response: `200 OK` — the deleted `Expense`.

---

## Error shapes (common across all endpoints above)

- `401 Unauthorized` — missing/invalid access token.
- `403 Forbidden` — role not permitted, or no restaurant selected (pre-SCOPED token).
- `404 Not Found` — resource doesn't exist, or exists in a different restaurant (tenant isolation).
- `409 Conflict` — waiter creation with a phone number already in use.
- `400 Bad Request` — validation errors (`class-validator`), body shape:
  ```
  { statusCode: 400, message: string | string[], error: "Bad Request" }
  ```
# Contract 3b — Orders, Print Queue, Realtime

Scope: `backend/src/orders/`, `backend/src/print-jobs/`, `backend/src/realtime/`.

All endpoints below (except the WebSocket gateway) are mounted under the global guard chain
(`JwtAuthGuard` → `RolesGuard` → `RestaurantScopeGuard`): every request needs `Authorization: Bearer <accessToken>`
with a `SCOPED`-phase token (i.e. the caller has already selected a restaurant), and is automatically
scoped to that `restaurantId`. A cross-tenant id (e.g. `GET /orders/:id` for another restaurant's order)
returns `404 Not Found`, not `403`.

Money fields (`price`, `total`, `discountAmount`) are integers, whole so'm.

---

## Orders — `backend/src/orders/`

### `POST /orders`
- Role: `ADMIN`, `WAITER`
- Creates a new order for a table, snapshots menu-item prices, applies active discounts,
  marks the table `OCCUPIED`, and enqueues one print job per station.

Request body:
```jsonc
{
  "tableId": "uuid",
  "items": [
    { "menuItemId": "uuid", "qty": 2, "note": "no onions" } // note optional, qty >= 1, items.length >= 1
  ]
}
```

Response `201`: the created `Order` with `items` included.
```jsonc
{
  "id": "uuid",
  "restaurantId": "uuid",
  "tableId": "uuid",
  "waiterId": "uuid",
  "status": "SENT",
  "total": 45000,
  "discountAmount": 5000,
  "createdAt": "2026-07-03T10:00:00.000Z",
  "syncedAt": null,
  "items": [
    {
      "id": "uuid",
      "orderId": "uuid",
      "restaurantId": "uuid",
      "menuItemId": "uuid",
      "stationId": "uuid",
      "qty": 2,
      "price": 25000,
      "note": "no onions",
      "status": "PENDING"
    }
  ]
}
```

Errors: `404` if `tableId` doesn't belong to the restaurant or any `menuItemId` doesn't exist
in the restaurant's menu; `400` if a `menuItemId` exists but `isAvailable === false`.

### `POST /orders/:id/items`
- Role: `ADMIN`, `WAITER`
- Appends items to an existing (not-yet-closed) order. Recomputes `total`/`discountAmount`
  over the full item set (existing + new) and enqueues print jobs only for the newly-added
  items' stations.

Request body:
```jsonc
{ "items": [ { "menuItemId": "uuid", "qty": 1, "note": "extra spicy" } ] }
```

Response `201`: the updated `Order` with the full `items` array included (same shape as `POST /orders`).

Errors: `404` if the order doesn't belong to the restaurant, or any `menuItemId` is invalid;
`400` if a `menuItemId` is not available.

### `GET /orders`
- Role: `ADMIN`
- Query params (all optional): `from` (`YYYY-MM-DD`, inclusive lower bound on `createdAt`),
  `to` (`YYYY-MM-DD`, inclusive upper bound on `createdAt`), `waiterId` (uuid), `status`
  (`SENT | PREPARING | READY | CLOSED`), `page` (default `1`), `pageSize` (default `20`).

Response `200`:
```jsonc
{
  "items": [
    {
      "id": "uuid",
      "status": "SENT",
      "total": 45000,
      "discountAmount": 5000,
      "createdAt": "2026-07-03T10:00:00.000Z",
      "syncedAt": null,
      "table": { "id": "uuid", "number": 4 },
      "waiter": { "id": "uuid", "name": "Aziz" }
    }
  ],
  "total": 137
}
```

### `GET /orders/:id`
- Role: `ADMIN`
- Full order detail.

Response `200`:
```jsonc
{
  "id": "uuid",
  "restaurantId": "uuid",
  "tableId": "uuid",
  "waiterId": "uuid",
  "status": "SENT",
  "total": 45000,
  "discountAmount": 5000,
  "createdAt": "2026-07-03T10:00:00.000Z",
  "syncedAt": null,
  "table": { "id": "uuid", "number": 4, "hallId": "uuid" },
  "waiter": { "id": "uuid", "name": "Aziz" },
  "items": [
    {
      "id": "uuid",
      "orderId": "uuid",
      "restaurantId": "uuid",
      "menuItemId": "uuid",
      "stationId": "uuid",
      "qty": 2,
      "price": 25000,
      "note": "no onions",
      "status": "PENDING",
      "menuItem": { "id": "uuid", "name": "Lagman" },
      "station": { "id": "uuid", "name": "Hot kitchen" }
    }
  ],
  "printJobs": [
    { "id": "uuid", "stationId": "uuid", "status": "PENDING", "attempts": 0, "createdAt": "2026-07-03T10:00:00.000Z" }
  ]
}
```
Errors: `404` if the order doesn't belong to the restaurant.

---

## Print jobs — `backend/src/print-jobs/`

### `GET /print-jobs`
- Role: `ADMIN`
- Query param (optional): `status` (`PENDING | PRINTED | FAILED`) — unrecognized values are ignored (no filter applied).

Response `200`: array of `PrintJob`.
```jsonc
[
  {
    "id": "uuid",
    "orderId": "uuid",
    "restaurantId": "uuid",
    "stationId": "uuid",
    "payload": {
      "printJobId": "uuid",
      "restaurantId": "uuid",
      "stationId": "uuid",
      "orderId": "uuid",
      "tableNumber": 4,
      "waiterName": "Aziz",
      "items": [ { "name": "Lagman", "qty": 2, "price": 25000, "note": "no onions" } ],
      "createdAt": "2026-07-03T10:00:00.000Z"
    },
    "status": "PENDING",
    "attempts": 0,
    "createdAt": "2026-07-03T10:00:00.000Z"
  }
]
```

### `POST /print-jobs/:id/retry`
- Role: `ADMIN`
- Only valid for a job currently `status: 'FAILED'`; resets it to `PENDING` in Postgres and
  re-enqueues it in BullMQ under a fresh job id (`<printJobId>:retry:<timestamp>`) — the
  `PrintJob.id` in the response/DB is unchanged.

Response `200`: the updated `PrintJob` (see shape above), `status: "PENDING"`.

Errors: `404` cross-tenant; `400` if the job's current status isn't `FAILED`.

---

## Realtime — `backend/src/realtime/`

`OrdersGateway` (Socket.io, `@nestjs/websockets`), mounted at the default Socket.io namespace `/`.
No auth is enforced yet (demo skeleton) — clients must pass `restaurantId` as a handshake query
param, e.g.:
```js
io("http://localhost:3000", { query: { restaurantId: "<uuid>" } });
```
On connect, the client is joined into the Socket.io room `restaurant:<restaurantId>`.

Event emitted to that room (not yet wired to any code path — the method exists and is exported
for the next phase): `order:status-changed`, payload shape TBD by whoever wires it (intended:
the updated order, or at least `{ orderId, status }`).

`RealtimeModule` exports `OrdersGateway`, which exposes:
```ts
emitOrderStatusChanged(restaurantId: string, payload: unknown): void
```

---

## `app.module.ts` wiring needed (NOT done by this agent — do not touch `app.module.ts`)

1. Register BullMQ's root connection (once, app-wide):
```ts
import { BullModule } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';

BullModule.forRootAsync({
  useFactory: (config: ConfigService) => ({
    connection: { url: config.get<string>('REDIS_URL') },
  }),
  inject: [ConfigService],
}),
```

2. Import the three new modules into `AppModule.imports`:
```ts
import { OrdersModule } from './orders/orders.module';
import { PrintJobsModule } from './print-jobs/print-jobs.module';
import { RealtimeModule } from './realtime/realtime.module';
```
# Contract 3c: Superadmin + Reports API

Covers the `superadmin/` (cross-tenant) and `reports/` (tenant-scoped, admin-facing) modules.
All endpoints require `Authorization: Bearer <accessToken>` (a `SCOPED`-phase token for
`reports/*`; superadmin's own login already issues a `SCOPED` token with no restaurant, per
`AuthService.login`).

Money fields are integers (whole so'm). Dates in responses are ISO 8601 strings unless noted.

---

## Superadmin — Restaurants

Base path: `/superadmin/restaurants`
Role: `SUPERADMIN` (cross-tenant; `@SkipTenantScope()` — works even on blocked restaurants)

### `GET /superadmin/restaurants`
List every restaurant.

Response: `RestaurantListItem[]`
```ts
{
  id: string;
  name: string;
  address: string;
  phone: string;
  status: 'ACTIVE' | 'BLOCKED';
  tariff: string;
  createdAt: string; // ISO datetime
  orderCount: number;
}
```

### `POST /superadmin/restaurants`
Create a restaurant.

Request body:
```ts
{
  name: string;
  address: string;
  phone: string;   // +998XXXXXXXXX
  tariff?: string; // default 'basic'
}
```
Response: the created `Restaurant` row (`id, name, address, phone, status, tariff, createdAt`).

### `GET /superadmin/restaurants/:id`
Single restaurant with its admin users.

Response:
```ts
{
  id: string;
  name: string;
  address: string;
  phone: string;
  status: 'ACTIVE' | 'BLOCKED';
  tariff: string;
  createdAt: string;
  admins: { id: string; name: string; phone: string; isBlocked: boolean }[];
}
```
404 if restaurant not found.

### `PATCH /superadmin/restaurants/:id`
Update name/address/phone (all optional, partial update).

Request body:
```ts
{ name?: string; address?: string; phone?: string }
```
Response: the updated `Restaurant` row.

### `PATCH /superadmin/restaurants/:id/block`
No body. Sets `status = 'BLOCKED'`. Response: the updated `Restaurant` row.
Effect is immediate: `RestaurantScopeGuard` re-checks restaurant status on every request for
non-superadmin roles, so blocked-restaurant staff are locked out without needing to re-login.

### `PATCH /superadmin/restaurants/:id/unblock`
No body. Sets `status = 'ACTIVE'`. Response: the updated `Restaurant` row.

### `PATCH /superadmin/restaurants/:id/tariff`
Request body:
```ts
{ tariff: string }
```
Response: the updated `Restaurant` row.

### `POST /superadmin/restaurants/:id/admins`
Create an ADMIN user linked to restaurant `:id`.

Request body:
```ts
{
  name: string;
  phone: string;    // +998XXXXXXXXX, globally unique across all users
  password: string; // min length 6, bcrypt-hashed
}
```
Response:
```ts
{ id: string; name: string; phone: string; role: 'ADMIN'; isBlocked: boolean }
```
409 `ConflictException` if the phone is already registered to any user. 404 if the restaurant
doesn't exist.

---

## Superadmin — Stats

Role: `SUPERADMIN`, `@SkipTenantScope()`

### `GET /superadmin/stats`
Global dashboard across every restaurant.

Response:
```ts
{
  totalRestaurants: number;
  activeRestaurants: number;
  blockedRestaurants: number;
  totalRevenue: number;   // sum of total over all CLOSED orders, all restaurants
  totalOrders: number;    // count of all orders, any status
  monthlyRevenue: { month: string; revenue: number }[]; // last 6 months, month = 'YYYY-MM', CLOSED orders only
  perRestaurantComparison: {
    restaurantId: string;
    name: string;
    revenue: number;    // CLOSED orders only
    orderCount: number; // CLOSED orders only
  }[];
}
```

### `GET /superadmin/restaurants/:id/stats`
Per-restaurant detail.

Response:
```ts
{
  revenueTrend: { date: string; revenue: number }[]; // last 30 days, daily, date = 'YYYY-MM-DD', CLOSED orders only
  totalOrders: number;   // CLOSED orders, all-time
  totalRevenue: number;  // CLOSED orders, all-time
  avgCheck: number;      // rounded average of CLOSED orders' total, all-time
  waiterCount: number;   // users with role WAITER linked to this restaurant
  adminCount: number;    // users with role ADMIN linked to this restaurant
}
```
404 if restaurant not found.

---

## Superadmin — Monitoring

Role: `SUPERADMIN`, `@SkipTenantScope()`

### `GET /superadmin/monitoring`
Mocked, **not persisted** — recomputed randomly on every call. Not a source of historical
truth; purely a live "is the local server up" demo feed.

Response: `RestaurantHeartbeat[]`
```ts
{
  restaurantId: string;
  name: string;
  isOnline: boolean;       // ~80% chance true
  lastHeartbeat: string;   // ISO datetime; 0-5 min ago if online, 10-60 min ago if offline
}[]
```

---

## Reports (admin-facing, tenant-scoped)

Base path: `/reports`
Role: `ADMIN` (normal tenant scoping — every query filtered by the caller's `restaurantId`
from `TenantContextService`, populated by the global `RestaurantScopeGuard`)

### `GET /reports/revenue?from&to`
Daily revenue series, `CLOSED` orders only. `from`/`to` are optional ISO 8601 date/datetime
strings; if omitted, defaults to the last 30 days (`to` = now, `from` = `to` - 30 days).

Response: `{ date: string; revenue: number; orderCount: number }[]` (`date` = `'YYYY-MM-DD'`,
ascending order)

### `GET /reports/top-items?from&to&limit&order`
Best/worst selling menu items, `CLOSED` orders only.
- `from`, `to`: optional ISO 8601, same default as above.
- `limit`: optional integer 1-100, default 10.
- `order`: optional `'top' | 'bottom'`, default `'top'` (top = highest `totalQty` first,
  bottom = lowest first).

Response:
```ts
{ menuItemId: string; name: string; totalQty: number; totalRevenue: number }[]
```

### `GET /reports/waiters?from&to`
Per-waiter performance, `CLOSED` orders only. `from`/`to` same defaults as above.

Response (sorted by `totalRevenue` descending):
```ts
{ waiterId: string; name: string; orderCount: number; totalRevenue: number; avgCheck: number }[]
```
`avgCheck` is `totalRevenue / orderCount`, rounded.

### `GET /reports/summary`
Today only (server local day boundaries, midnight to midnight).

Response:
```ts
{
  revenue: number;     // sum of today's CLOSED orders' total
  orderCount: number;  // count of today's CLOSED orders
  avgCheck: number;    // rounded average of today's CLOSED orders' total
  expenses: number;    // sum of today's Expense.amount
  netProfit: number;   // revenue - expenses
}
```

---

## Module registration (for whoever wires `app.module.ts`)

```ts
import { SuperadminModule } from './superadmin/superadmin.module';
import { ReportsModule } from './reports/reports.module';
```
Add both to the `imports: [...]` array of `AppModule`. Both modules are self-contained
(controllers + services + DTOs only); they rely on the already-global `PrismaModule` and
`CommonModule` (for `PrismaService` / `TenantContextService`) and do not need to be imported
by any other module.
