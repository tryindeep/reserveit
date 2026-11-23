import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { login as loginApi, register, registerClient } from "../api/auth";
import { useAuthStore } from "../store/authStore";
import { getErrorMessage } from "../utils/getErrorMessage";
export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<"login" | "customer" | "partner">(() => {
    const requestedMode = searchParams.get("mode");
    return requestedMode === "customer" || requestedMode === "partner" ? requestedMode : "login";
  });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);
  const resumeBooking = Boolean((location.state as { from?: { pathname?: string } } | null)?.from?.pathname?.startsWith("/showtimes/"));
  const updatePhone = (value: string) => setPhone(
    value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "").slice(0, 15),
  );
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result =
        mode === "login"
          ? await loginApi(email, password)
          : mode === "partner"
            ? await registerClient({
                email,
                password,
                name,
                phone,
                businessName,
              })
            : await register({ email, password, name, phone });
      login(result.user, result.token);
      const returnTo = (location.state as { from?: { pathname?: string; search?: string; hash?: string } } | null)?.from;
      navigate(
        result.user.role === "CUSTOMER" && returnTo?.pathname
          ? `${returnTo.pathname}${returnTo.search ?? ""}${returnTo.hash ?? ""}`
          : result.user.role === "SYSTEM_ADMIN"
          ? "/admin"
          : result.user.role === "CLIENT"
            ? "/partner"
            : "/movies",
      );
    } catch (err: unknown) {
      setError(getErrorMessage(err, "We couldn’t complete that request. Please try again."));
      setLoading(false);
    }
  };
  return (
    <main className="auth-page">
      <section className="auth-card">
        <form className="auth-form" onSubmit={handleSubmit}>
          <Link className="auth-brand" to="/movies">
            <span className="brand-mark"><img src="/reserveit-mark.svg" alt="" /></span>
            <span>reserveit</span>
          </Link>
          <div className="auth-form-heading">
            <span className="auth-form-kicker">{mode === "login" ? "YOUR SEAT IS WAITING" : mode === "partner" ? "JOIN AS A THEATRE PARTNER" : "JOIN RESERVEIT"}</span>
            <h1>{mode === "login" ? "Welcome back!" : mode === "partner" ? "Bring your cinema online." : "Your next story starts here."}</h1>
            <p>{mode === "login" ? resumeBooking ? "Sign in to return to your screening and continue choosing seats." : "Sign in to find your film and pick your perfect seat." : mode === "partner" ? "Create a partner account. An administrator will review your application." : "Create an account and make your next movie night yours."}</p>
          </div>
          <div className="auth-tabs" role="group" aria-label="Choose sign-in or account creation">
            <button type="button" onClick={() => setMode("login")} className={mode === "login" ? "active" : ""} aria-pressed={mode === "login"}>Sign in</button>
            <button type="button" onClick={() => setMode("customer")} className={mode !== "login" ? "active" : ""} aria-pressed={mode !== "login"}>Create account</button>
          </div>
          {mode === "login" && <p className="admin-note">Admin and theatre partner? Sign in with your account here.</p>}
          {mode !== "login" && <label className="field">Your name<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required /></label>}
          {mode === "partner" && <label className="field">Cinema or business name<input autoComplete="organization" value={businessName} onChange={(e) => setBusinessName(e.target.value)} required /></label>}
          {mode !== "login" && <label className="field">Phone number<input type="tel" inputMode="numeric" autoComplete="tel" pattern="\+?[1-9][0-9]{7,14}" placeholder="9876543210 or +919876543210" value={phone} onChange={(e) => updatePhone(e.target.value)} required /></label>}
          <label className="field">Email address<input type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label className="field">Password<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder={mode === "login" ? "Enter your password" : "At least 12 characters"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={mode === "login" ? 1 : 12} /></label>
          {error && <div className="error">{error}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Working…" : mode === "login" ? "Sign in" : "Create account"}<span aria-hidden="true">↗</span></button>
          <p className="auth-partner-link">{mode === "partner" ? "Booking tickets instead?" : "Run a cinema?"} <button type="button" onClick={() => setMode(mode === "partner" ? "customer" : "partner")}>{mode === "partner" ? "Create a customer account" : "Register as a theatre partner"}</button></p>
        </form>
        <aside className="auth-art-panel">
          <div className="auth-art-top"><span>RESERVEIT / CINEMA CLUB</span><span>01—03</span></div>
          <div className="auth-art-visual" aria-hidden="true"><div className="auth-reel reel-one"/><div className="auth-reel reel-two"/><div className="auth-beam"/><div className="auth-ticket-shape"><span>ADMIT ONE</span><b>YOUR<br />NIGHT OUT</b><i>R—01</i></div></div>
          <div className="auth-art-copy"><span>MAKE ROOM FOR A STORY</span><h2>Big screen.<br /><em>Your seat.</em></h2><p>Browse films, choose exactly where you sit, and keep every booking in one place.</p></div>
          <Link className="auth-back-link" to="/movies">Explore films <span>↗</span></Link>
        </aside>
      </section>
    </main>
  );
}
