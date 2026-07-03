import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/features/auth/LoginPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { RestaurantsListPage } from '@/features/restaurants/RestaurantsListPage';
import { RestaurantDetailPage } from '@/features/restaurants/RestaurantDetailPage';
import { MonitoringPage } from '@/features/monitoring/MonitoringPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'restaurants', element: <RestaurantsListPage /> },
      { path: 'restaurants/:id', element: <RestaurantDetailPage /> },
      { path: 'monitoring', element: <MonitoringPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
