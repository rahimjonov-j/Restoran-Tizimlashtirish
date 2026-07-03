import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';

export function ProtectedRoute() {
  const phase = useAuthStore((s) => s.phase);

  if (phase === 'ANONYMOUS') {
    return <Navigate to="/login" replace />;
  }
  if (phase === 'PRE_SELECT') {
    return <Navigate to="/select-restaurant" replace />;
  }

  return <Outlet />;
}
