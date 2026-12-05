"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, User } from "@/lib/api";
import { clearGuestCart, getGuestCart, getGuestCartCount } from "@/lib/guestCart";

type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
  cartCount: number;
  login: (email: string, password: string) => Promise<User>;
  register: (details: { username: string; email: string; password: string; phone: string }) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  refreshCartCount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function setAuthCookies(token: string, role: string) {
  if (typeof document !== "undefined") {
    document.cookie = `hawkeye_token=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
    document.cookie = `hawkeye_role=${encodeURIComponent(role)}; path=/; max-age=604800; SameSite=Lax`;
  }
}

function clearAuthCookies() {
  if (typeof document !== "undefined") {
    document.cookie = "hawkeye_token=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "hawkeye_role=; path=/; max-age=0; SameSite=Lax";
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async () => {
    const savedToken = token || (typeof window !== "undefined" ? localStorage.getItem("hawkeye_token") : null);
    if (!savedToken) {
      setCartCount(getGuestCartCount());
      return;
    }
    try {
      const items = await api.getCart(savedToken);
      const count = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
      setCartCount(count);
    } catch {
      setCartCount(0);
    }
  }, [token]);

  const refreshProfile = useCallback(async () => {
    const savedToken = token || (typeof window !== "undefined" ? localStorage.getItem("hawkeye_token") : null);
    if (!savedToken) {
      clearAuthCookies();
      setUser(null);
      setCartCount(getGuestCartCount());
      return;
    }
    try {
      const profile = await api.getProfile(savedToken);
      setUser(profile);
      setAuthCookies(savedToken, profile.role);
      await refreshCartCount();
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message.toLowerCase() : "";
      const isAuthError =
        errorMsg.includes("invalid") ||
        errorMsg.includes("expired") ||
        errorMsg.includes("unauthorized") ||
        errorMsg.includes("authorization token");

      if (isAuthError) {
        localStorage.removeItem("hawkeye_token");
        clearAuthCookies();
        setUser(null);
        setToken(null);
        setCartCount(0);
      }
    }
  }, [token, refreshCartCount]);

  useEffect(() => {
    const savedToken = localStorage.getItem("hawkeye_token");
    if (savedToken) {
      setToken(savedToken);
      // Immediately ensure auth cookies exist so edge middleware has the token
      setAuthCookies(savedToken, "user");

      api
        .getProfile(savedToken)
        .then((profile) => {
          setUser(profile);
          setAuthCookies(savedToken, profile.role);
          return api.getCart(savedToken);
        })
        .then((items) => {
          const count = items ? items.reduce((sum, item) => sum + (item.quantity || 1), 0) : 0;
          setCartCount(count);
        })
        .catch((err: unknown) => {
          const errorMsg = err instanceof Error ? err.message.toLowerCase() : "";
          const isAuthError =
            errorMsg.includes("invalid") ||
            errorMsg.includes("expired") ||
            errorMsg.includes("unauthorized") ||
            errorMsg.includes("authorization token");

          if (isAuthError) {
            localStorage.removeItem("hawkeye_token");
            clearAuthCookies();
            setUser(null);
            setToken(null);
            setCartCount(0);
          } else {
            console.warn("Could not reach backend to refresh profile, keeping session:", err);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      clearAuthCookies();
      setCartCount(getGuestCartCount());
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const data = await api.login({ email, password });
    localStorage.setItem("hawkeye_token", data.token);
    setAuthCookies(data.token, data.user.role);
    setToken(data.token);
    setUser(data.user);

    // Merge any guest cart items into the logged-in user's cart
    const guestItems = getGuestCart();
    if (guestItems.length > 0 && data.user?.role !== "admin") {
      try {
        await Promise.all(
          guestItems.map((item) =>
            api.addToCart(item.product_id, item.quantity, data.token)
          )
        );
        clearGuestCart();
      } catch {
        // Ignore merge errors; user can still check cart
      }
    }

    // Fetch cart count
    try {
      const items = await api.getCart(data.token);
      setCartCount(items.reduce((sum, item) => sum + (item.quantity || 1), 0));
    } catch {
      setCartCount(0);
    }
    return data.user as User;
  };

  const register = async (details: { username: string; email: string; password: string; phone: string }) => {
    await api.register(details);
  };

  const logout = () => {
    localStorage.removeItem("hawkeye_token");
    clearAuthCookies();
    setUser(null);
    setToken(null);
    setCartCount(getGuestCartCount());
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        cartCount,
        login,
        register,
        logout,
        refreshProfile,
        refreshCartCount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

