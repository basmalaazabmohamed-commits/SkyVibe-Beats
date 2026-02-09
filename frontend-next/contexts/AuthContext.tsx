"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

const AUTH_STORAGE_KEY = "skyvibe-user";

export interface User {
  email: string;
  token: string;
  name?: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, token: string, name?: string) => void;
  logout: () => void;
  setStoredUser: (u: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

function getDisplayName(user: User): string {
  return user.name?.trim() || user.email.split("@")[0] || "User";
}

export function useDisplayName(): string | null {
  const { user } = useAuth();
  return user ? getDisplayName(user) : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const s = localStorage.getItem(AUTH_STORAGE_KEY);
      if (s) {
        const parsed = JSON.parse(s) as User;
        if (parsed?.email && parsed?.token) setUser(parsed);
      }
    } catch {
      /* ignore */
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setStoredUser = useCallback((u: User | null) => {
    setUser(u);
    if (u) {
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(u));
      } catch {
        /* ignore */
      }
    } else {
      try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } catch {
        /* ignore */
      }
    }
  }, []);

  const login = useCallback((email: string, token: string, name?: string) => {
    setStoredUser({ email, token, name });
  }, [setStoredUser]);

  const logout = useCallback(() => {
    setStoredUser(null);
  }, [setStoredUser]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, setStoredUser }}>
      {children}
    </AuthContext.Provider>
  );
}
