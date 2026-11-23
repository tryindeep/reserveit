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

  if (!user) return <Navigate to="/login" replace />;
  const managementPath = user.role === "SYSTEM_ADMIN" ? "/admin" : user.role === "CLIENT" ? "/partner" : null;
  const renderBookings = (items: BookingSummary[], empty: string) => items.length ? (
    <div className="booking-history">{items.map((booking) => <article key={booking.id} className="booking-history-item">
      <div><b>{booking.showtime.movie.name}</b><span>{booking.showtime.screen.theater.name}, {booking.showtime.screen.theater.city} · {booking.showtime.screen.name}</span><span>{new Date(booking.showtime.startTime).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span></div>
      <div className="booking-history-meta"><b>₹{booking.totalAmount.toLocaleString("en-IN")}</b><span className={`booking-status ${booking.status.toLowerCase()}`}>{booking.status}</span><span>Seats {booking.bookingSeats.map((item) => `${item.seat.row}${item.seat.number}`).join(", ")}</span></div>
    </article>)}</div>
  ) : <p className="muted">{empty}</p>;

  return <div className="app-shell account-page-shell"><SiteHeader /><main className="page account-page">
    <div className="account-page-heading"><div><span className="eyebrow">YOUR RESERVEIT</span><h1 className="title">The nights you’ve<br /><em>got planned.</em></h1></div><span className="account-index">ACCOUNT / 01</span></div>
    <section className="account-card"><div><span className="eyebrow">PROFILE</span><h2>{user.name}</h2><p>{user.email}</p>{user.phone && <p>{user.phone}</p>}</div>{managementPath && <Link className="btn" to={managementPath}>Open management dashboard ↗</Link>}</section>
    {user.role === "CUSTOMER" && <>
      {error && <div className="error account-error"><span>{error}</span><button type="button" onClick={() => { setError(""); setLoading(true); setReloadKey((key) => key + 1); }}>Try again</button></div>}
      <section className="account-section"><div className="account-section-heading"><div><span className="eyebrow">ON YOUR CALENDAR</span><h2>Coming up</h2></div><span>{upcoming.length.toString().padStart(2, "0")} BOOKINGS</span></div>{loading ? <p className="muted">Loading bookings…</p> : !error && renderBookings(upcoming, "Nothing booked yet. Find a film for your next night out.")}</section>
      <section className="account-section"><div className="account-section-heading"><div><span className="eyebrow">THE ARCHIVE</span><h2>Past screenings</h2></div><span>{previous.length.toString().padStart(2, "0")} BOOKINGS</span></div>{loading ? null : !error && renderBookings(previous, "Your booking history will appear here after your first screening.")}</section>
    </>}
  </main></div>;
}
