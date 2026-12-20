import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../store';

interface ProtectedRouteProps {
  requireAdmin?: boolean;
  children: ReactNode;
}

export function ProtectedRoute({ requireAdmin = false, children }: ProtectedRouteProps) {
  const { user, initialized } = useAppSelector((state) => state.auth);

  if (!initialized) {
    return <p className="status">Проверка сессии...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !user.is_admin) {
    return <Navigate to="/storage" replace />;
  }

  return <>{children}</>;
}
