import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';

/** Guards the authenticated part of the app: PIN login only. */
export function ProtectedRoute() {
  const token = useAuthStore((s) => s.token);

  if (!token) return <Navigate to="/pin" replace />;
  return <Outlet />;
}

/** Redirects an already-logged-in waiter straight past the login screen. */
export function RedirectIfAuthed({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token);
  if (token) return <Navigate to="/" replace />;
  return <>{children}</>;
}
