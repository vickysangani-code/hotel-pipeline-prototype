import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { User } from '../data/types';
import { login as loginService } from '../services/authService';
import { useDataStore } from './DataStoreContext';

export const SESSION_KEY = 'hotel-pipeline-portal-prototype-session-v1';

interface AuthContextValue {
  currentUser: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { state } = useDataStore();
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    window.sessionStorage.getItem(SESSION_KEY),
  );

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === currentUserId) ?? null,
    [state.users, currentUserId],
  );

  const login = useCallback(
    (username: string, password: string) => {
      const user = loginService(state, username, password);
      if (!user) return false;
      setCurrentUserId(user.id);
      window.sessionStorage.setItem(SESSION_KEY, user.id);
      return true;
    },
    [state],
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    window.sessionStorage.removeItem(SESSION_KEY);
  }, []);

  const value = useMemo(() => ({ currentUser, login, logout }), [currentUser, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
