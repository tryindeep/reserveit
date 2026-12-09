// Imports a dependency used by this component.
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
// Imports a dependency used by this component.
import { useEffect, useState } from "react";
// Imports a dependency used by this component.
import { useAuthStore } from "../store/authStore";
// Imports a dependency used by this component.
import { BrandLogo } from "./BrandLogo";

// Declares this component value or its supporting type.
export function SiteHeader() {
  // Declares this component value or its supporting type.
  const user = useAuthStore((state) => state.user);
  // Declares this component value or its supporting type.
  const logout = useAuthStore((state) => state.logout);
  // Declares this component value or its supporting type.
  const navigate = useNavigate();
  // Declares this component value or its supporting type.
  const location = useLocation();
  // Declares this component value or its supporting type.
  const [menuOpen, setMenuOpen] = useState(false);

  // Performs the next step in this component’s behavior.
  useEffect(() => {
    // Controls this component’s state or error flow.
    if (!menuOpen) return;
    // Declares this component value or its supporting type.
    const closeOnEscape = (event: KeyboardEvent) => {
      // Controls this component’s state or error flow.
      if (event.key === "Escape") setMenuOpen(false);
    // Closes the surrounding component expression.
    };
    // Performs the next step in this component’s behavior.
    window.addEventListener("keydown", closeOnEscape);
    // Returns the component output to React.
    return () => window.removeEventListener("keydown", closeOnEscape);
  // Closes the surrounding component expression.
  }, [menuOpen]);

  // Declares this component value or its supporting type.
  const initials =
    // Performs the next step in this component’s behavior.
    user?.name
      // Performs the next step in this component’s behavior.
      ?.split(" ")
      // Performs the next step in this component’s behavior.
      .map((name) => name[0])
      // Performs the next step in this component’s behavior.
      .join("")
      // Performs the next step in this component’s behavior.
      .slice(0, 2)
      // Performs the next step in this component’s behavior.
      .toUpperCase() || "R";

  // Declares this component value or its supporting type.
  const handleLogout = () => {
    // Performs the next step in this component’s behavior.
    logout();
    // Performs the next step in this component’s behavior.
    navigate("/login", { replace: true });
  // Closes the surrounding component expression.
  };

  // Returns the component output to React.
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
      // Closes the surrounding component expression.
      ) : (
        /* Describes this element and its attributes within the view. */<div className="nav-actions">
          {/* Describes this element and its attributes within the view. */}<Link className="nav-signin" to="/login">Sign in</Link>
          {/* Describes this element and its attributes within the view. */}<Link className="nav-cta" to="/login?mode=customer">Get started {/* Describes this element and its attributes within the view. */}<span aria-hidden="true">↗</span></Link>
        </div>
      // Closes the surrounding component expression.
      )}
    </header>
    </div>
  // Closes the surrounding component expression.
  );
// Closes the surrounding component expression.
}
