import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { BrandLogo } from "./BrandLogo";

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
    /* Describes this element and its attributes within the view. */<div className={`site-header-shell reserveit-nav-shell${menuOpen ? " menu-open" : ""}`}>
    {/* Describes this element and its attributes within the view. */}<header className="site-header reserveit-nav">
      {/* Describes this element and its attributes within the view. */}<Link className="brand" to="/movies">
        {/* Describes this element and its attributes within the view. */}<BrandLogo />
      </Link>
      {/* Describes this element and its attributes within the view. */}<nav id="reserveit-main-nav" className="nav-links" aria-label="Main navigation">
        {/* Describes this element and its attributes within the view. */}<NavLink to="/movies" className={({ isActive }) => isActive || location.pathname === "/" ? "active" : undefined} aria-current={location.pathname === "/" ? "page" : undefined} onClick={() => setMenuOpen(false)}>Films</NavLink>
        {/* Describes this element and its attributes within the view. */}<NavLink to="/how-it-works" onClick={() => setMenuOpen(false)}>How it works</NavLink>
        {/* Describes this element and its attributes within the view. */}<Link to="/login?mode=partner" onClick={() => setMenuOpen(false)}>For theatres</Link>
      </nav>
      {/* Describes this element and its attributes within the view. */}<button className="nav-menu-toggle" type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="reserveit-main-nav" onClick={() => setMenuOpen((open) => !open)}>{/* Describes this element and its attributes within the view. */}<span />{/* Describes this element and its attributes within the view. */}<span />{/* Describes this element and its attributes within the view. */}<span /></button>
      {/* Evaluates the dynamic content for this view. */}{user ? (
        /* Describes this element and its attributes within the view. */<div className="account-actions">
          {/* Describes this element and its attributes within the view. */}<Link className="profile" to="/account" title="Open account">
            {/* Describes this element and its attributes within the view. */}<i className="avatar">{/* Evaluates the dynamic content for this view. */}{initials}</i>
            {/* Describes this element and its attributes within the view. */}<span>{/* Evaluates the dynamic content for this view. */}{user.name.split(" ")[0]}</span>
          </Link>
          {/* Describes this element and its attributes within the view. */}<Link className="nav-cta" to={user.role === "SYSTEM_ADMIN" ? "/admin" : user.role === "CLIENT" ? "/partner" : "/account"}>My account</Link>
          {/* Describes this element and its attributes within the view. */}<button
            className="logout-button"
            type="button"
            onClick={handleLogout}
          >
            {/* Identifies the text rendered in this view. */}Log out
          </button>
        </div>
      ) : (
        /* Describes this element and its attributes within the view. */<div className="nav-actions">
          {/* Describes this element and its attributes within the view. */}<Link className="nav-signin" to="/login">Sign in</Link>
          {/* Describes this element and its attributes within the view. */}<Link className="nav-cta" to="/login?mode=customer">Get started {/* Describes this element and its attributes within the view. */}<span aria-hidden="true">↗</span></Link>
        </div>
      )}
    </header>
    </div>
  );
}
