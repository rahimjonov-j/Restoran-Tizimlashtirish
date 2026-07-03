import type { ReactElement } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';

export function ProtectedRoute({ children }: { children: ReactElement }) {
  const phase = useAuthStore((s) => s.phase);
  if (phase !== 'SCOPED') {
    return <Navigate to="/login" replace />;
  }
  return children;
}
