import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, Card, Input } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";

// PUBLIC_INTERFACE
export default function LoginPage() {
  /** Login form. */
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const from = useMemo(() => loc.state?.from || "/orders", [loc.state]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [state, setState] = useState({ loading: false, error: null });

  const onSubmit = async (e) => {
    e.preventDefault();
    setState({ loading: true, error: null });

    if (!email.includes("@")) {
      setState({ loading: false, error: "Please enter a valid email address." });
      return;
    }
    if (password.length < 4) {
      setState({ loading: false, error: "Password must be at least 4 characters." });
      return;
    }

    try {
      await login(email.trim(), password);
      nav(from, { replace: true });
    } catch (err) {
      setState({ loading: false, error: err?.message || "Login failed" });
      return;
    }
    setState({ loading: false, error: null });
  };

  return (
    <div className="stack">
      <h1 className="h2">Login</h1>

      <Card
        title="Welcome back"
        subtitle="Authenticate to access your orders and admin (if enabled)."
      >
        <form className="stack" onSubmit={onSubmit}>
          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {state.error ? <div className="field-error" role="alert">{state.error}</div> : null}

          <div className="row">
            <Button type="submit" disabled={state.loading} variant="primary">
              {state.loading ? "Signing in…" : "Login"}
            </Button>
            <div className="spacer" />
            <Link className="link" to="/signup">Need an account?</Link>
          </div>
        </form>
      </Card>

      <div className="muted">
        Backend currently exposes only <code>GET /</code> in OpenAPI; login may fail until auth endpoints are implemented.
      </div>
    </div>
  );
}
