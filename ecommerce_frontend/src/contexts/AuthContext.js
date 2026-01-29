import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, getAuthToken, setAuthToken } from "../api/client";

const AuthContext = createContext(null);

// PUBLIC_INTERFACE
export function AuthProvider({ children }) {
  /** Provides auth state + login/logout helpers for the app. */
  const [token, setTokenState] = useState(() => getAuthToken());
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: null });

  const refreshMe = useCallback(async () => {
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const me = await api.me();
      setUser(me);
    } catch (e) {
      // token might be invalid; clear it
      setAuthToken(null);
      setTokenState(null);
      setUser(null);
    }
  }, [token]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (mounted) setStatus({ loading: true, error: null });
        await refreshMe();
      } catch (e) {
        if (mounted) setStatus({ loading: false, error: e?.message || "Auth error" });
        return;
      }
      if (mounted) setStatus({ loading: false, error: null });
    })();
    return () => {
      mounted = false;
    };
  }, [refreshMe]);

  const login = useCallback(async (email, password) => {
    const res = await api.login(email, password);
    // accept common backend response shapes
    const newToken = res?.access_token || res?.token || res?.jwt;
    if (!newToken) {
      throw new Error("Login succeeded but token was not returned.");
    }
    setAuthToken(newToken);
    setTokenState(newToken);
    await refreshMe();
    return res;
  }, [refreshMe]);

  const signup = useCallback(async (email, password) => {
    return api.signup(email, password);
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setTokenState(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      status,
      isAuthenticated: Boolean(token),
      login,
      signup,
      logout,
      refreshMe,
      // naive role check (expects backend user to include is_admin/role)
      isAdmin: Boolean(user?.is_admin || user?.role === "admin"),
    }),
    [token, user, status, login, signup, logout, refreshMe]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// PUBLIC_INTERFACE
export function useAuth() {
  /** Hook to access auth state and actions. */
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
