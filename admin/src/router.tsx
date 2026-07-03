import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { LoginPage } from '@/features/auth/LoginPage';
import { SelectRestaurantPage } from '@/features/auth/SelectRestaurantPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { MenuPage } from '@/features/menu/MenuPage';
import { OrdersPage } from '@/features/orders/OrdersPage';
import { OrderDetailPage } from '@/features/orders/OrderDetailPage';
import { WaitersPage } from '@/features/waiters/WaitersPage';
import { WaiterStatsPage } from '@/features/waiters/WaiterStatsPage';
import { ReportsPage } from '@/features/reports/ReportsPage';
import { DiscountsPage } from '@/features/discounts/DiscountsPage';
import { StationsPage } from '@/features/stations/StationsPage';
import { TablesPage } from '@/features/tables/TablesPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/select-restaurant', element: <SelectRestaurantPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <DashboardPage /> },
          { path: '/menu', element: <MenuPage /> },
          { path: '/orders', element: <OrdersPage /> },
          { path: '/orders/:id', element: <OrderDetailPage /> },
          { path: '/waiters', element: <WaitersPage /> },
          { path: '/waiters/:id', element: <WaiterStatsPage /> },
          { path: '/reports', element: <ReportsPage /> },
          { path: '/discounts', element: <DiscountsPage /> },
          { path: '/stations', element: <StationsPage /> },
          { path: '/tables', element: <TablesPage /> },
          { path: '/settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
