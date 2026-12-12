import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../services/api";
import { login, register } from "../services/auth";
import { Button } from "../components/ui/Button";

function AuthArt({ registerMode }: { registerMode?: boolean }) {
  return <aside className="auth-art"><span className="auth-art__star" aria-hidden="true">✳</span><p className="eyebrow">A good plan starts somewhere</p><h1>{registerMode ? <>Make room<br />for <em>more.</em></> : <>The outside<br />is calling.</>}</h1><p>{registerMode ? "A few details and you’re one step closer to your next favorite night." : "Your next favorite night might be one tap away."}</p></aside>;
}

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const session = await login(email, password);
      signIn({ token: session.token, user: session.user });
      const next = params.get("next");
      navigate(next?.startsWith("/") ? next : "/");
    } catch (err) { setError(err instanceof ApiError ? err.message : "Sign in couldn’t be completed."); }
    finally { setBusy(false); }
  }

  return <div className="page-wrap auth-page"><AuthArt /><section className="auth-card" aria-labelledby="login-title">
    <p className="eyebrow">Welcome back</p><h2 id="login-title">Let’s pick up where you left off.</h2><p>Sign in to book your next night out.</p>
    {params.get("registered") === "1" && <p className="notice" role="status">Account created. Sign in to start making plans.</p>}
    <form className="form-stack" onSubmit={submit}>
      <div className="field"><label htmlFor="login-email">Email</label><input className="input" id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
      <div className="field"><label htmlFor="login-password">Password</label><input className="input" id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="form-actions"><Button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in ↗"}</Button></div>
    </form>
    <p className="form-footnote">New around here? <Link to="/register">Create an account</Link></p>
  </section></div>;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await register(name, email, password);
      navigate("/login?registered=1");
    } catch (err) { setError(err instanceof ApiError ? err.message : "Your account couldn’t be created."); }
    finally { setBusy(false); }
  }

  return <div className="page-wrap auth-page"><AuthArt registerMode /><section className="auth-card" aria-labelledby="register-title">
    <p className="eyebrow">Come on in</p><h2 id="register-title">Make your account.</h2><p>Keep your plans, bookings, and good nights all in one place.</p>
    <form className="form-stack" onSubmit={submit}>
      <div className="field"><label htmlFor="register-name">Your name</label><input className="input" id="register-name" autoComplete="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></div>
      <div className="field"><label htmlFor="register-email">Email</label><input className="input" id="register-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
      <div className="field"><label htmlFor="register-password">Password</label><input className="input" id="register-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /><span className="field-label">At least 8 characters</span></div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="form-actions"><Button type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account ↗"}</Button></div>
    </form>
    <p className="form-footnote">Already have an account? <Link to="/login">Sign in</Link></p>
  </section></div>;
}
