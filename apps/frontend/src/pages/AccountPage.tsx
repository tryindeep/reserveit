// Imports a dependency used by this component.
import { Link, Navigate } from "react-router-dom";
// Imports a dependency used by this component.
import { useEffect, useMemo, useState } from "react";
// Imports a dependency used by this component.
import { SiteHeader } from "../components/SiteHeader";
// Imports a dependency used by this component.
import { getMyBookings } from "../api/bookings";
// Imports a dependency used by this component.
import { useAuthStore } from "../store/authStore";
// Imports a dependency used by this component.
import type { BookingSummary } from "../types/types";
// Imports a dependency used by this component.
import { getErrorMessage } from "../utils/getErrorMessage";

// Performs the next step in this component’s behavior.
export default function AccountPage() {
  // Declares this component value or its supporting type.
  const user = useAuthStore((state) => state.user);
  // Declares this component value or its supporting type.
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  // Declares this component value or its supporting type.
  const [loading, setLoading] = useState(true);
  // Declares this component value or its supporting type.
  const [error, setError] = useState("");
  // Declares this component value or its supporting type.
  const [reloadKey, setReloadKey] = useState(0);

  // Performs the next step in this component’s behavior.
  useEffect(() => {
    // Controls this component’s state or error flow.
    if (user?.role !== "CUSTOMER") return;
    // Performs the next step in this component’s behavior.
    let active = true;
    // Performs the next step in this component’s behavior.
    getMyBookings()
      // Performs the next step in this component’s behavior.
      .then((items) => {
        // Controls this component’s state or error flow.
        if (active) setBookings(items);
      // Closes the surrounding component expression.
      })
      // Performs the next step in this component’s behavior.
      .catch((requestError: unknown) => {
        // Controls this component’s state or error flow.
        if (active) setError(getErrorMessage(requestError, "Could not load bookings."));
      // Closes the surrounding component expression.
      })
      // Performs the next step in this component’s behavior.
      .finally(() => {
        // Controls this component’s state or error flow.
        if (active) setLoading(false);
      // Closes the surrounding component expression.
      });
    // Returns the component output to React.
    return () => { active = false; };
  // Closes the surrounding component expression.
  }, [user?.role, reloadKey]);

  // Declares this component value or its supporting type.
  const [upcoming, previous] = useMemo(() => bookings.reduce<[BookingSummary[], BookingSummary[]]>((groups, booking) => {
    // Declares this component value or its supporting type.
    const isUpcoming = new Date(booking.showtime.startTime) >= new Date() && ["PENDING", "CONFIRMED"].includes(booking.status);
    // Performs the next step in this component’s behavior.
    groups[isUpcoming ? 0 : 1].push(booking);
    // Returns the component output to React.
    return groups;
  // Closes the surrounding component expression.
  }, [[], []]), [bookings]);

  if (!user) return /* Describes this element and its attributes within the view. */<Navigate to="/login" replace />;
  // Declares this component value or its supporting type.
  const managementPath = user.role === "SYSTEM_ADMIN" ? "/admin" : user.role === "CLIENT" ? "/partner" : null;
  // Declares this component value or its supporting type.
  const renderBookings = (items: BookingSummary[], empty: string) => items.length ? (
    /* Describes this element and its attributes within the view. */<div className="booking-history">{/* Evaluates the dynamic content for this view. */}{items.map((booking) => /* Describes this element and its attributes within the view. */<article key={booking.id} className="booking-history-item">
      {/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{booking.showtime.movie.name}</b>{/* Describes this element and its attributes within the view. */}<span>{/* Evaluates the dynamic content for this view. */}{booking.showtime.screen.theater.name}, {/* Evaluates the dynamic content for this view. */}{booking.showtime.screen.theater.city} · {/* Evaluates the dynamic content for this view. */}{booking.showtime.screen.name}</span>{/* Describes this element and its attributes within the view. */}<span>{/* Evaluates the dynamic content for this view. */}{new Date(booking.showtime.startTime).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span></div>
      {/* Describes this element and its attributes within the view. */}<div className="booking-history-meta">{/* Describes this element and its attributes within the view. */}<b>₹{/* Evaluates the dynamic content for this view. */}{booking.totalAmount.toLocaleString("en-IN")}</b>{/* Describes this element and its attributes within the view. */}<span className={`booking-status ${booking.status.toLowerCase()}`}>{/* Evaluates the dynamic content for this view. */}{booking.status}</span>{/* Describes this element and its attributes within the view. */}<span>Seats {/* Evaluates the dynamic content for this view. */}{booking.bookingSeats.map((item) => `${item.seat.row}${item.seat.number}`).join(", ")}</span></div>
    </article>)}</div>
  ) : /* Describes this element and its attributes within the view. */<p className="muted">{/* Evaluates the dynamic content for this view. */}{empty}</p>;

  return /* Describes this element and its attributes within the view. */<div className="app-shell account-page-shell">{/* Describes this element and its attributes within the view. */}<SiteHeader />{/* Describes this element and its attributes within the view. */}<main className="page account-page">
    {/* Describes this element and its attributes within the view. */}<div className="account-page-heading">{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<span className="eyebrow">YOUR RESERVEIT</span>{/* Describes this element and its attributes within the view. */}<h1 className="title">The nights you’ve{/* Describes this element and its attributes within the view. */}<br />{/* Describes this element and its attributes within the view. */}<em>got planned.</em></h1></div>{/* Describes this element and its attributes within the view. */}<span className="account-index">ACCOUNT / 01</span></div>
    {/* Describes this element and its attributes within the view. */}<section className="account-card">{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<span className="eyebrow">PROFILE</span>{/* Describes this element and its attributes within the view. */}<h2>{/* Evaluates the dynamic content for this view. */}{user.name}</h2>{/* Describes this element and its attributes within the view. */}<p>{/* Evaluates the dynamic content for this view. */}{user.email}</p>{/* Evaluates the dynamic content for this view. */}{user.phone && /* Describes this element and its attributes within the view. */<p>{/* Evaluates the dynamic content for this view. */}{user.phone}</p>}</div>{/* Evaluates the dynamic content for this view. */}{managementPath && /* Describes this element and its attributes within the view. */<Link className="btn" to={managementPath}>Open management dashboard ↗</Link>}</section>
    {/* Evaluates the dynamic content for this view. */}{user.role === "CUSTOMER" && <>
      {/* Evaluates the dynamic content for this view. */}{error && /* Describes this element and its attributes within the view. */<div className="error account-error">{/* Describes this element and its attributes within the view. */}<span>{/* Evaluates the dynamic content for this view. */}{error}</span>{/* Describes this element and its attributes within the view. */}<button type="button" onClick={() => { setError(""); setLoading(true); setReloadKey((key) => key + 1); }}>Try again</button></div>}
      {/* Describes this element and its attributes within the view. */}<section className="account-section">{/* Describes this element and its attributes within the view. */}<div className="account-section-heading">{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<span className="eyebrow">ON YOUR CALENDAR</span>{/* Describes this element and its attributes within the view. */}<h2>Coming up</h2></div>{/* Describes this element and its attributes within the view. */}<span>{/* Evaluates the dynamic content for this view. */}{upcoming.length.toString().padStart(2, "0")} BOOKINGS</span></div>{/* Evaluates the dynamic content for this view. */}{loading ? /* Describes this element and its attributes within the view. */<p className="muted">Loading bookings…</p> : !error && renderBookings(upcoming, "Nothing booked yet. Find a film for your next night out.")}</section>
      {/* Describes this element and its attributes within the view. */}<section className="account-section">{/* Describes this element and its attributes within the view. */}<div className="account-section-heading">{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<span className="eyebrow">THE ARCHIVE</span>{/* Describes this element and its attributes within the view. */}<h2>Past screenings</h2></div>{/* Describes this element and its attributes within the view. */}<span>{/* Evaluates the dynamic content for this view. */}{previous.length.toString().padStart(2, "0")} BOOKINGS</span></div>{/* Evaluates the dynamic content for this view. */}{loading ? null : !error && renderBookings(previous, "Your booking history will appear here after your first screening.")}</section>
    // Performs the next step in this component’s behavior.
    </>}
  </main></div>;
// Closes the surrounding component expression.
}
