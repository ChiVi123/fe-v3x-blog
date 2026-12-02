"use client";

import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { onUnauthorized } from "~/service/client/api-client";
import { changePassword as changePasswordRequest, getMe, loginUser, logoutUser } from "~/service/client/auth.service";
import type { AuthUser, ChangePasswordInput } from "~/types";

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (payload: ChangePasswordInput) => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await getMe();
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    // Subscribe to session expiration from api client
    const unsubscribe = onUnauthorized(() => {
      setUser(null);
    });
    return unsubscribe;
  }, [refreshUser]);

  const login = useCallback(async (payload: { email: string; password: string }) => {
    await loginUser(payload);
    const me = await getMe();
    setUser(me);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  }, []);

  const changePassword = useCallback(async (payload: ChangePasswordInput) => {
    await changePasswordRequest(payload);
    // BE đã xóa hết session và service đã bỏ access token: phiên này kết thúc.
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      login,
      logout,
      changePassword,
      refreshUser,
    }),
    [user, isLoading, login, logout, changePassword, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
