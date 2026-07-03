# Backend — Restaurant System API

NestJS + Prisma (PostgreSQL 16) + Redis/BullMQ demo backend for the restaurant automation system.
Multi-tenant (every restaurant's data is isolated by `restaurantId`), JWT auth with restaurant
selection, RBAC (`SUPERADMIN` / `ADMIN` / `WAITER`), Swagger docs, a print-job queue skeleton.

## Requirements

- Node.js 20+
- Docker (for Postgres + Redis) — or your own local Postgres 16 / Redis instance
- pnpm (`corepack enable` or `npm i -g pnpm`)

## Setup

Run these from the **repo root** (`restaurant-system/`), not from `backend/`:

```bash
# 1. Start Postgres + Redis
docker compose up -d

# 2. Install dependencies (installs all 3 workspace packages)
pnpm install

# 3. Configure env (defaults already match docker-compose.yml, usually no edits needed)
cp .env.example backend/.env

# 4. Push the Prisma schema to the database (no migration history needed for a fresh demo DB)
pnpm db:push

# 5. Seed demo data (superadmin, 2 restaurants, menus, 60 days of orders, etc.)
pnpm seed

# 6. Start the backend
pnpm dev:backend
```

The API listens on `http://localhost:3000`. Swagger UI: `http://localhost:3000/api/docs`.

## Login credentials (after `pnpm seed`)

Password for **every** seeded account is `demo1234`.

| Role | Phone |
|---|---|
| Superadmin | `+998901234567` |
| Chinor admin | printed by the seed script (also visible via `GET /superadmin/restaurants` once logged in as superadmin) |
| Riviera admin | printed by the seed script |

Run `pnpm seed` and read its console output for the exact admin/waiter phone numbers and each
waiter's 4-digit PIN — they're generated per-run (deterministically, since the seed uses a fixed
random seed, so the same numbers come out every time you re-seed).

## Architecture notes

- **Multi-tenancy**: every restaurant-scoped request is filtered by `restaurantId`, taken from the
  caller's JWT (never from the request body). See `src/common/tenant/tenant-scoped.service.ts` —
  every domain service extends this base class, which 404s on any cross-tenant lookup by ID.
- **Auth flow**: `POST /auth/login` → `SUPERADMIN` gets a fully-scoped token immediately;
  `ADMIN`/`WAITER` get a `PRE_SELECT` token, then call `GET /auth/my-restaurants` and
  `POST /auth/select-restaurant` to get a restaurant-scoped token.
  `RestaurantScopeGuard` re-checks the restaurant's `ACTIVE` status and the user's `isBlocked`
  flag on **every** request, so a superadmin block takes effect immediately, not just at next login.
- **Print queue**: `POST /orders` groups the order's items by station and writes one `PrintJob`
  row per station group, then enqueues a BullMQ job per row (queue `print-jobs`). The worker
  (`print-jobs/print-queue.processor.ts`) runs in the same process as the API for this demo — it
  just logs a mock ticket and marks the row `PRINTED`. `POST /print-jobs/:id/retry` re-enqueues a
  `FAILED` job.
- **Waiter app**: not built yet (next phase), but the backend already exposes everything it needs:
  `POST /orders`, `POST /orders/:id/items`, `GET /menu`, `GET /tables`, plus PIN fields on `User`.

## Useful scripts (run from repo root)

```bash
pnpm db:push          # sync Prisma schema to the DB (no migration files)
pnpm db:generate       # regenerate the Prisma client after schema changes
pnpm seed              # reset + reseed demo data
pnpm --filter backend exec prisma studio   # browse the DB in a GUI
```
