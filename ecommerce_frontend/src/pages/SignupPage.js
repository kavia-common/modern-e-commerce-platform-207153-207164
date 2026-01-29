import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Card, Input } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";

// PUBLIC_INTERFACE
export default function SignupPage() {
  /** Signup form. */
  const { signup } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  const [state, setState] = useState({ loading: false, error: null, ok: false });

  const onSubmit = async (e) => {
    e.preventDefault();
    setState({ loading: true, error: null, ok: false });

    if (!email.includes("@")) {
      setState({ loading: false, error: "Please enter a valid email address.", ok: false });
      return;
    }
    if (password.length < 4) {
      setState({ loading: false, error: "Password must be at least 4 characters.", ok: false });
      return;
    }
    if (password !== password2) {
      setState({ loading: false, error: "Passwords do not match.", ok: false });
      return;
    }

    try {
      await signup(email.trim(), password);
      setState({ loading: false, error: null, ok: true });
      nav("/login", { replace: true });
    } catch (err) {
      setState({ loading: false, error: err?.message || "Signup failed", ok: false });
    }
  };

  return (
    <div className="stack">
      <h1 className="h2">Signup</h1>

      <Card
        title="Create your account"
        subtitle="Join the neon marketplace."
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
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input
            label="Confirm password"
            name="password2"
            type="password"
            autoComplete="new-password"
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
          />

          {state.error ? <div className="field-error" role="alert">{state.error}</div> : null}

          <div className="row">
            <Button type="submit" disabled={state.loading} variant="primary">
              {state.loading ? "Creating…" : "Signup"}
            </Button>
            <div className="spacer" />
            <Link className="link" to="/login">Already have an account?</Link>
          </div>
        </form>
      </Card>

      <div className="muted">
        Signup requires backend <code>/auth/signup</code> endpoint.
      </div>
    </div>
  );
}
