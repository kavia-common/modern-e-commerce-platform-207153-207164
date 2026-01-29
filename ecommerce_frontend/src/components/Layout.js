import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// PUBLIC_INTERFACE
export function Layout({ children }) {
  /** App shell: retro top nav + content container. */
  const { isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>

      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">▣</span>
            <span className="brand-name">RetroShop</span>
          </div>

          <nav className="nav" aria-label="Primary">
            <NavLink className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} to="/">
              Store
            </NavLink>
            <NavLink className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} to="/cart">
              Cart
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} to="/orders">
                  Orders
                </NavLink>
                {isAdmin ? (
                  <NavLink className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} to="/admin">
                    Admin
                  </NavLink>
                ) : null}
                <button className="nav-link nav-link-button" onClick={logout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} to="/login">
                  Login
                </NavLink>
                <NavLink className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} to="/signup">
                  Signup
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="main" className="container main">
        {children}
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>RetroShop UI</span>
          <span className="footer-dim">API: {process.env.REACT_APP_API_BASE || process.env.REACT_APP_BACKEND_URL}</span>
        </div>
      </footer>
    </div>
  );
}
