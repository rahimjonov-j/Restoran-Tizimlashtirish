import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { ProtectedRoute, RedirectIfAuthed } from '@/components/layout/ProtectedRoute';
import { Skeleton } from '@/components/ui/Skeleton';

const PinLoginScreen = lazy(() => import('@/features/auth/PinLoginScreen').then((m) => ({ default: m.PinLoginScreen })));
const TablesScreen = lazy(() => import('@/features/tables/TablesScreen').then((m) => ({ default: m.TablesScreen })));
const MenuScreen = lazy(() => import('@/features/menu/MenuScreen').then((m) => ({ default: m.MenuScreen })));
const CartScreen = lazy(() => import('@/features/cart/CartScreen').then((m) => ({ default: m.CartScreen })));
const OrderDetailScreen = lazy(() => import('@/features/orders/OrderDetailScreen').then((m) => ({ default: m.OrderDetailScreen })));
const MyOrdersScreen = lazy(() => import('@/features/orders/MyOrdersScreen').then((m) => ({ default: m.MyOrdersScreen })));
const SettingsScreen = lazy(() => import('@/features/settings/SettingsScreen').then((m) => ({ default: m.SettingsScreen })));

function RouteFallback() {
  return (
    <div className="flex-1 flex flex-col gap-2 p-4">
      <Skeleton className="h-14" />
      <Skeleton className="h-28" />
      <Skeleton className="h-28" />
    </div>
  );
}

function withSuspense(element: ReactNode) {
  return <Suspense fallback={<RouteFallback />}>{element}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/pin',
    element: (
      <RedirectIfAuthed>
        {withSuspense(<PinLoginScreen />)}
      </RedirectIfAuthed>
    ),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: withSuspense(<TablesScreen />) },
          { path: '/orders', element: withSuspense(<MyOrdersScreen />) },
        ],
      },
      { path: '/menu/:tableId', element: withSuspense(<MenuScreen />) },
      { path: '/cart', element: withSuspense(<CartScreen />) },
      { path: '/orders/:orderId', element: withSuspense(<OrderDetailScreen />) },
      { path: '/settings', element: withSuspense(<SettingsScreen />) },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
