# Admin panel

React 18 + TypeScript + Vite dashboard for a single restaurant's day-to-day management: menu,
orders, waiters, reports, discounts, stations/printers, tables.

## Run (from repo root, after backend is set up — see the root README)

```bash
cp admin/.env.example admin/.env   # VITE_API_URL, defaults to http://localhost:3000
pnpm dev:admin
```

Opens on http://localhost:5174. Login with a restaurant admin's phone (printed by `pnpm seed`,
password `demo1234`). If the account is linked to more than one restaurant you'll land on a
restaurant-select screen first; with exactly one restaurant it auto-selects.

## Pages

- **Login** / **Select restaurant** — phone+password, then restaurant selection if applicable.
- **Dashboard** — today's revenue/orders/avg check/expenses/net profit, 7-day revenue chart,
  top 5 items, active tables grid (color-coded by status).
- **Menu** — category tabs, item grid, add/edit dialog, one-click stop-list toggle
  (**true optimistic update** — flips instantly, rolls back on error).
- **Orders** — filters (date range, waiter, status), server-paginated table, order detail
  (items, notes, stations, print job statuses).
- **Waiters** — list, add, block/unblock, PIN reset (shows the new PIN once), sortable ranking
  tab (orders/revenue/avg check per waiter).
- **Reports** — period picker, revenue chart, top/bottom items, revenue-vs-expenses-vs-profit
  table, add-expense form, CSV export (client-side).
- **Discounts** — list, create (percent/amount, item-or-whole-order, date range).
- **Stations & printers** — station list with printer IP/port, failed print jobs + retry.
- **Tables** — grid grouped by hall, add/edit.
- **Settings** — profile + language switch.

## Stack

Same as the superadmin panel (see its README) — React Router v7, TanStack Query, Zustand
(persisted auth store, key `admin-auth-storage`, tracks `restaurant`/`restaurantOptions` for the
multi-restaurant flow), Tailwind + shadcn/ui-style kit, Recharts, TanStack Table, react-i18next,
react-hook-form + zod, axios with refresh interceptor.

## Notes

- Built and type-checked/linted in a sandbox without a live backend — verified with `tsc -b`,
  `vite build`, and `eslint`, all clean. First real run against a live API happens on your machine.
- Tenant isolation is enforced entirely on the backend (every request is scoped by the JWT's
  `restaurantId`); this panel never sends a `restaurantId` in request bodies.
- CSV export in Reports is generated client-side from the currently displayed data — there is no
  backend CSV endpoint.
