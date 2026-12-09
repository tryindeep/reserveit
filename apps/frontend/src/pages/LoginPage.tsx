import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { login as loginApi, register, registerClient } from "../api/auth";
import { useAuthStore } from "../store/authStore";
import { BrandLogo } from "../components/BrandLogo";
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
    /* Describes this element and its attributes within the view. */<main className="auth-page">
      {/* Describes this element and its attributes within the view. */}<section className="auth-card">
        {/* Describes this element and its attributes within the view. */}<form className="auth-form" onSubmit={handleSubmit}>
          {/* Describes this element and its attributes within the view. */}<Link className="auth-brand" to="/movies">
            {/* Describes this element and its attributes within the view. */}<BrandLogo />
          </Link>
          {/* Describes this element and its attributes within the view. */}<div className="auth-form-heading">
            {/* Describes this element and its attributes within the view. */}<span className="auth-form-kicker">{/* Evaluates the dynamic content for this view. */}{mode === "login" ? "YOUR SEAT IS WAITING" : mode === "partner" ? "JOIN AS A THEATRE PARTNER" : "JOIN RESERVEIT"}</span>
            {/* Describes this element and its attributes within the view. */}<h1>{/* Evaluates the dynamic content for this view. */}{mode === "login" ? "Welcome back!" : mode === "partner" ? "Bring your cinema online." : "Your next story starts here."}</h1>
            {/* Describes this element and its attributes within the view. */}<p>{/* Evaluates the dynamic content for this view. */}{mode === "login" ? resumeBooking ? "Sign in to return to your screening and continue choosing seats." : "Sign in to find your film and pick your perfect seat." : mode === "partner" ? "Create a partner account. An administrator will review your application." : "Create an account and make your next movie night yours."}</p>
          </div>
          {/* Describes this element and its attributes within the view. */}<div className="auth-tabs" role="group" aria-label="Choose sign-in or account creation">
            {/* Describes this element and its attributes within the view. */}<button type="button" onClick={() => setMode("login")} className={mode === "login" ? "active" : ""} aria-pressed={mode === "login"}>Sign in</button>
            {/* Describes this element and its attributes within the view. */}<button type="button" onClick={() => setMode("customer")} className={mode !== "login" ? "active" : ""} aria-pressed={mode !== "login"}>Create account</button>
          </div>
          {/* Evaluates the dynamic content for this view. */}{mode === "login" && /* Describes this element and its attributes within the view. */<p className="admin-note">Admin and theatre partner? Sign in with your account here.</p>}
          {/* Evaluates the dynamic content for this view. */}{mode !== "login" && /* Describes this element and its attributes within the view. */<label className="field">Your name{/* Describes this element and its attributes within the view. */}<input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required /></label>}
          {/* Evaluates the dynamic content for this view. */}{mode === "partner" && /* Describes this element and its attributes within the view. */<label className="field">Cinema or business name{/* Describes this element and its attributes within the view. */}<input autoComplete="organization" value={businessName} onChange={(e) => setBusinessName(e.target.value)} required /></label>}
          {/* Evaluates the dynamic content for this view. */}{mode !== "login" && /* Describes this element and its attributes within the view. */<label className="field">Phone number{/* Describes this element and its attributes within the view. */}<input type="tel" inputMode="numeric" autoComplete="tel" pattern="\+?[1-9][0-9]{7,14}" placeholder="9876543210 or +919876543210" value={phone} onChange={(e) => updatePhone(e.target.value)} required /></label>}
          {/* Describes this element and its attributes within the view. */}<label className="field">Email address{/* Describes this element and its attributes within the view. */}<input type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          {/* Describes this element and its attributes within the view. */}<label className="field">Password{/* Describes this element and its attributes within the view. */}<input type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder={mode === "login" ? "Enter your password" : "At least 12 characters"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={mode === "login" ? 1 : 12} /></label>
          {/* Evaluates the dynamic content for this view. */}{error && /* Describes this element and its attributes within the view. */<div className="error">{/* Evaluates the dynamic content for this view. */}{error}</div>}
          {/* Describes this element and its attributes within the view. */}<button className="auth-submit" type="submit" disabled={loading}>{/* Evaluates the dynamic content for this view. */}{loading ? "Working…" : mode === "login" ? "Sign in" : "Create account"}{/* Describes this element and its attributes within the view. */}<span aria-hidden="true">↗</span></button>
          {/* Describes this element and its attributes within the view. */}<p className="auth-partner-link">{/* Evaluates the dynamic content for this view. */}{mode === "partner" ? "Booking tickets instead?" : "Run a cinema?"} {/* Describes this element and its attributes within the view. */}<button type="button" onClick={() => setMode(mode === "partner" ? "customer" : "partner")}>{/* Evaluates the dynamic content for this view. */}{mode === "partner" ? "Create a customer account" : "Register as a theatre partner"}</button></p>
        </form>
        {/* Describes this element and its attributes within the view. */}<aside className="auth-art-panel">
          {/* Describes this element and its attributes within the view. */}<div className="auth-art-top">{/* Describes this element and its attributes within the view. */}<span>RESERVEIT / CINEMA CLUB</span>{/* Describes this element and its attributes within the view. */}<span>01—03</span></div>
          {/* Describes this element and its attributes within the view. */}<div className="auth-art-visual" aria-hidden="true">{/* Describes this element and its attributes within the view. */}<div className="auth-reel reel-one"/>{/* Describes this element and its attributes within the view. */}<div className="auth-reel reel-two"/>{/* Describes this element and its attributes within the view. */}<div className="auth-beam"/>{/* Describes this element and its attributes within the view. */}<div className="auth-ticket-shape">{/* Describes this element and its attributes within the view. */}<span>ADMIT ONE</span>{/* Describes this element and its attributes within the view. */}<b>YOUR{/* Describes this element and its attributes within the view. */}<br />NIGHT OUT</b>{/* Describes this element and its attributes within the view. */}<i>R—01</i></div></div>
          {/* Describes this element and its attributes within the view. */}<div className="auth-art-copy">{/* Describes this element and its attributes within the view. */}<span>MAKE ROOM FOR A STORY</span>{/* Describes this element and its attributes within the view. */}<h2>Big screen.{/* Describes this element and its attributes within the view. */}<br />{/* Describes this element and its attributes within the view. */}<em>Your seat.</em></h2>{/* Describes this element and its attributes within the view. */}<p>Browse films, choose exactly where you sit, and keep every booking in one place.</p></div>
          {/* Describes this element and its attributes within the view. */}<Link className="auth-back-link" to="/movies">Explore films {/* Describes this element and its attributes within the view. */}<span>↗</span></Link>
        </aside>
      </section>
    </main>
  );
}
