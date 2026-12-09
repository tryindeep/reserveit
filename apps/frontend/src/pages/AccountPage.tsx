import { Link, Navigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "../components/SiteHeader";
import { getMyBookings } from "../api/bookings";
import { useAuthStore } from "../store/authStore";
import type { BookingSummary } from "../types/types";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function AccountPage() {
  const user = useAuthStore((state) => state.user);
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (user?.role !== "CUSTOMER") return;
    let active = true;
    getMyBookings()
      .then((items) => {
        if (active) setBookings(items);
      })
      .catch((requestError: unknown) => {
        if (active) setError(getErrorMessage(requestError, "Could not load bookings."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [user?.role, reloadKey]);

  const [upcoming, previous] = useMemo(() => bookings.reduce<[BookingSummary[], BookingSummary[]]>((groups, booking) => {
    const isUpcoming = new Date(booking.showtime.startTime) >= new Date() && ["PENDING", "CONFIRMED"].includes(booking.status);
    groups[isUpcoming ? 0 : 1].push(booking);
    return groups;
  }, [[], []]), [bookings]);

  if (!user) return /* Describes this element and its attributes within the view. */<Navigate to="/login" replace />;
  const managementPath = user.role === "SYSTEM_ADMIN" ? "/admin" : user.role === "CLIENT" ? "/partner" : null;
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
    </>}
  </main></div>;
}
