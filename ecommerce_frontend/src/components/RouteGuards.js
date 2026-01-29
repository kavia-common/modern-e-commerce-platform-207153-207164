import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// PUBLIC_INTERFACE
export function RequireAuth({ children }) {
  /** Protects a route; redirects to /login if not authenticated. */
  const { isAuthenticated, status } = useAuth();
  const loc = useLocation();

  if (status.loading) return <div className="loader">Loading…</div>;
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  return children;
}

// PUBLIC_INTERFACE
export function RequireAdmin({ children }) {
  /** Protects a route; redirects to / if not admin. */
  const { isAuthenticated, isAdmin, status } = useAuth();

  if (status.loading) return <div className="loader">Loading…</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}
