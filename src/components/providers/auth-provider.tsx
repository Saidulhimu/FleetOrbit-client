'use client';

import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiRequest } from '@/lib/api-client';
import type { AuthUser, Role } from '@/types/domain';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PUBLIC_PATHS_NO_AUTH_REQUIRED = new Set([
  '/',
  '/services',
  '/pricing',
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
]);

function isPublicPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return PUBLIC_PATHS_NO_AUTH_REQUIRED.has(pathname) || pathname.startsWith('/track');
}

function hasSessionHintCookie(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie.split(';').some((cookie) => cookie.trim().startsWith('fo_session=1'));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkedOnce, setCheckedOnce] = useState(false);

  const setUser = useCallback((nextUser: AuthUser | null) => {
    setUserState(nextUser);
    setLoading(false);
    setCheckedOnce(true);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiRequest<{ user: AuthUser }>('/auth/me');
      setUserState(res.data.user);
    } catch {
      setUserState(null);
    } finally {
      setLoading(false);
      setCheckedOnce(true);
    }
  }, []);

  useEffect(() => {
    // Skip redundant 401 -> 401 refresh calls on public pages when no session cookie exists.
    if (!checkedOnce && isPublicPath(pathname) && !hasSessionHintCookie()) {
      setLoading(false);
      return;
    }

    if (!checkedOnce) {
      void refreshUser();
    }
  }, [pathname, checkedOnce, refreshUser]);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', skipRefresh: true });
    } catch {
      // Clear local auth state even if network logout fails.
    } finally {
      setUserState(null);
      if (typeof document !== 'undefined') {
        document.cookie = 'fo_session=; path=/; max-age=0';
      }
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

export function hasRole(user: AuthUser | null, allowed: readonly Role[]): boolean {
  return user !== null && allowed.includes(user.role);
}
