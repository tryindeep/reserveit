import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const initials =
    user?.name
      ?.split(" ")
      .map((name) => name[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "R";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className={`site-header-shell reserveit-nav-shell${menuOpen ? " menu-open" : ""}`}>
    <header className="site-header reserveit-nav">
      <Link className="brand" to="/movies">
        <span className="brand-mark"><img src="/reserveit-mark.svg" alt="" /></span>reserveit
      </Link>
      <nav id="reserveit-main-nav" className="nav-links" aria-label="Main navigation">
        <NavLink to="/movies" className={({ isActive }) => isActive || location.pathname === "/" ? "active" : undefined} aria-current={location.pathname === "/" ? "page" : undefined} onClick={() => setMenuOpen(false)}>Films</NavLink>
        <NavLink to="/how-it-works" onClick={() => setMenuOpen(false)}>How it works</NavLink>
        <Link to="/login?mode=partner" onClick={() => setMenuOpen(false)}>For theatres</Link>
      </nav>
      <button className="nav-menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="reserveit-main-nav" onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button>
      {user ? (
        <div className="account-actions">
          <ThemeToggle />
          <Link className="profile" to="/account" title="Open account">
            <i className="avatar">{initials}</i>
            <span>{user.name.split(" ")[0]}</span>
          </Link>
          <Link className="nav-cta" to={user.role === "SYSTEM_ADMIN" ? "/admin" : user.role === "CLIENT" ? "/partner" : "/account"}>My account</Link>
          <button
            className="logout-button"
            type="button"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
      ) : (
        <div className="nav-actions">
          <ThemeToggle />
          <Link className="nav-signin" to="/login">Sign in</Link>
          <Link className="nav-cta" to="/login?mode=customer">Get started <span aria-hidden="true">↗</span></Link>
        </div>
      )}
    </header>
    </div>
  );
}
