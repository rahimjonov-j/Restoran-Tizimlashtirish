# Superadmin panel

React 18 + TypeScript + Vite dashboard for platform-wide restaurant management (block/unblock
restaurants, tariffs, cross-restaurant stats, mock local-server monitoring).

## Run (from repo root, after backend is set up — see the root README)

```bash
cp superadmin/.env.example superadmin/.env   # VITE_API_URL, defaults to http://localhost:3000
pnpm dev:superadmin
```

Opens on http://localhost:5173. Login with the superadmin phone from the root README
(`+998901234567` / `demo1234`).

## Pages

- **Login** — phone + password.
- **Dashboard** — restaurant counts, total revenue/orders, monthly revenue chart, per-restaurant
  comparison chart.
- **Restaurants** — searchable/sortable table, add/edit, block/unblock, drill into a restaurant
  for its stats, admin list, and tariff.
- **Monitoring** — mock online/offline status + last-heartbeat per restaurant (randomized on the
  backend on every poll — this is a live mock feed, not historical data).
- **Settings** — profile + uz/ru language switch.

## Stack

React Router v7, TanStack Query, Zustand (persisted auth store, key `superadmin-auth-storage`),
Tailwind + a hand-authored shadcn/ui-style component kit (`src/components/ui`), Recharts,
TanStack Table (via `src/components/common/DataTable.tsx`), react-i18next (`uz` default, `ru`
scaffolded), react-hook-form + zod, axios with an automatic single-flight refresh-token
interceptor (`src/lib/api-client.ts`).

## Notes

- Built and type-checked/linted in a sandbox without a live backend — verified with
  `tsc -b`, `vite build`, and `eslint`, all clean. First real run against a live API happens on
  your machine; if something looks off after `pnpm seed`, check the Swagger docs
  (`http://localhost:3000/api/docs`) against `API_CONTRACT.md` at the repo root.
- The monitoring feed is intentionally not persisted (see `API_CONTRACT.md`) — refreshing/polling
  will show different random online/offline states each time, that's expected.
