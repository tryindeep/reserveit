// Imports a dependency used by this component.
import { useState } from "react";
// Imports a dependency used by this component.
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
// Imports a dependency used by this component.
import { login as loginApi, register, registerClient } from "../api/auth";
// Imports a dependency used by this component.
import { useAuthStore } from "../store/authStore";
// Imports a dependency used by this component.
import { BrandLogo } from "../components/BrandLogo";
// Imports a dependency used by this component.
import { getErrorMessage } from "../utils/getErrorMessage";
// Performs the next step in this component’s behavior.
export default function LoginPage() {
  // Declares this component value or its supporting type.
  const [searchParams] = useSearchParams();
  // Declares this component value or its supporting type.
  const [mode, setMode] = useState<"login" | "customer" | "partner">(() => {
    // Declares this component value or its supporting type.
    const requestedMode = searchParams.get("mode");
    // Returns the component output to React.
    return requestedMode === "customer" || requestedMode === "partner" ? requestedMode : "login";
  // Closes the surrounding component expression.
  });
  // Declares this component value or its supporting type.
  const [email, setEmail] = useState("");
  // Declares this component value or its supporting type.
  const [password, setPassword] = useState("");
  // Declares this component value or its supporting type.
  const [name, setName] = useState("");
  // Declares this component value or its supporting type.
  const [phone, setPhone] = useState("");
  // Declares this component value or its supporting type.
  const [businessName, setBusinessName] = useState("");
  // Declares this component value or its supporting type.
  const [error, setError] = useState("");
  // Declares this component value or its supporting type.
  const [loading, setLoading] = useState(false);
  // Declares this component value or its supporting type.
  const navigate = useNavigate();
  // Declares this component value or its supporting type.
  const location = useLocation();
  // Declares this component value or its supporting type.
  const login = useAuthStore((s) => s.login);
  // Declares this component value or its supporting type.
  const resumeBooking = Boolean((location.state as { from?: { pathname?: string } } | null)?.from?.pathname?.startsWith("/showtimes/"));
  // Declares this component value or its supporting type.
  const updatePhone = (value: string) => setPhone(
    // Performs the next step in this component’s behavior.
    value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "").slice(0, 15),
  // Closes the surrounding component expression.
  );
  // Declares this component value or its supporting type.
  const handleSubmit = async (e: React.FormEvent) => {
    // Performs the next step in this component’s behavior.
    e.preventDefault();
    // Performs the next step in this component’s behavior.
    setError("");
    // Performs the next step in this component’s behavior.
    setLoading(true);
    // Controls this component’s state or error flow.
    try {
      // Declares this component value or its supporting type.
      const result =
        // Performs the next step in this component’s behavior.
        mode === "login"
          // Performs the next step in this component’s behavior.
          ? await loginApi(email, password)
          // Performs the next step in this component’s behavior.
          : mode === "partner"
            // Performs the next step in this component’s behavior.
            ? await registerClient({
                // Performs the next step in this component’s behavior.
                email,
                // Performs the next step in this component’s behavior.
                password,
                // Performs the next step in this component’s behavior.
                name,
                // Performs the next step in this component’s behavior.
                phone,
                // Performs the next step in this component’s behavior.
                businessName,
              // Closes the surrounding component expression.
              })
            // Performs the next step in this component’s behavior.
            : await register({ email, password, name, phone });
      // Performs the next step in this component’s behavior.
      login(result.user, result.token);
      // Declares this component value or its supporting type.
      const returnTo = (location.state as { from?: { pathname?: string; search?: string; hash?: string } } | null)?.from;
      // Performs the next step in this component’s behavior.
      navigate(
        // Performs the next step in this component’s behavior.
        result.user.role === "CUSTOMER" && returnTo?.pathname
          // Performs the next step in this component’s behavior.
          ? `${returnTo.pathname}${returnTo.search ?? ""}${returnTo.hash ?? ""}`
          // Performs the next step in this component’s behavior.
          : result.user.role === "SYSTEM_ADMIN"
          // Performs the next step in this component’s behavior.
          ? "/admin"
          // Performs the next step in this component’s behavior.
          : result.user.role === "CLIENT"
            // Performs the next step in this component’s behavior.
            ? "/partner"
            // Performs the next step in this component’s behavior.
            : "/movies",
      // Closes the surrounding component expression.
      );
    // Closes the surrounding component expression.
    } catch (err: unknown) {
      // Performs the next step in this component’s behavior.
      setError(getErrorMessage(err, "We couldn’t complete that request. Please try again."));
      // Performs the next step in this component’s behavior.
      setLoading(false);
    // Closes the surrounding component expression.
    }
  // Closes the surrounding component expression.
  };
  // Returns the component output to React.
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
  // Closes the surrounding component expression.
  );
// Closes the surrounding component expression.
}
