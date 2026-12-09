import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import { getStoredToken, registerUnauthorizedHandler, setStoredToken } from '../api/axiosClient';
import { UserSessionInfo } from '../types/hrms';

interface AuthContextValue {
  user: UserSessionInfo | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  hasPermission: (code: string) => boolean;
  hasAnyPermission: (...codes: string[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSessionInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const handleUnauthorized = useCallback(() => {
    setUser(null);
    setStoredToken(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(handleUnauthorized);
  }, [handleUnauthorized]);

  const refreshSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const session = await authApi.me();
      setUser(session);
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    setStoredToken(res.accessToken);
    setUser(res.user);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore if already expired
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  };

  const hasPermission = useCallback(
    (code: string) => Boolean(user?.permissions?.includes(code)),
    [user]
  );

  const hasAnyPermission = useCallback(
    (...codes: string[]) => codes.some((c) => user?.permissions?.includes(c)),
    [user]
  );

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout, refreshSession, hasPermission, hasAnyPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
