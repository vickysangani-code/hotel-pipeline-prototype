import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import type { Role } from '../../data/types';
import { useAuth } from '../../context/AuthContext';

interface RequireRoleProps {
  role: Role | 'any';
  children: ReactNode;
}

/** Route guard: unauthenticated users go to /login; wrong-role users are redirected to their own home. */
export function RequireRole({ role, children }: RequireRoleProps) {
  const { currentUser } = useAuth();

  if (!currentUser) return <Navigate to="/login" replace />;
  if (role !== 'any' && currentUser.role !== role) {
    return <Navigate to={currentUser.role === 'developer' ? '/developer/projects' : '/pmo/queue'} replace />;
  }
  return <>{children}</>;
}
