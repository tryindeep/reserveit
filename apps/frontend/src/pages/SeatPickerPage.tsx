import { Link, useNavigate, useParams } from "react-router-dom";
import type { Showtime, ShowtimeSeat } from "../types/types";
import { useEffect, useMemo, useState } from "react";
import { getShowtime, getShowtimeSeats } from "../api/showtimes";
import { holdSeats } from "../api/bookings";
import { SeatGrid } from "../components/SeatGrid";
import { SiteHeader } from "../components/SiteHeader";
import { getErrorMessage } from "../utils/getErrorMessage";
export default function SeatPickerPage() {
  const { showtimeId } = useParams<{ showtimeId: string }>();
  const [loaded, setLoaded] = useState<{ showtimeId: string; attempt: number; showtime: Showtime | null; seats: ShowtimeSeat[]; error?: string } | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [holding, setHolding] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (!showtimeId) return;
    let active = true;
    Promise.all([getShowtime(showtimeId), getShowtimeSeats(showtimeId)])
      .then(([nextShowtime, nextSeats]) => {
        if (!active) return;
        setLoaded({ showtimeId, attempt: reloadKey, showtime: nextShowtime, seats: nextSeats });
        setSelected([]);
      })
      .catch(() => {
        if (active) setLoaded({ showtimeId, attempt: reloadKey, showtime: null, seats: [], error: "We couldn’t load this screening. Check your connection and try again." });
      });
    return () => { active = false; };
  }, [showtimeId, reloadKey]);
  const current = loaded && loaded.showtimeId === showtimeId && loaded.attempt === reloadKey ? loaded : null;
  const loading = current === null;
  const showtime = current?.showtime ?? null;
  const seats = useMemo(() => current?.seats ?? [], [current]);
  const loadError = current?.error ?? "";
  const selectedSeats = useMemo(
    () => seats.filter((s) => selected.includes(s.seatId)),
    [seats, selected],
  );
  const total = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  const priceBySeatType = useMemo(() => {
    const prices = new Map<string, number>();
    seats.forEach((seat) => prices.set(seat.seat.seatType, seat.price));
    return [...prices.entries()];
  }, [seats]);
  const toggleSeat = (id: string) =>
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((seatId) => seatId !== id)
        : [...prev, id],
    );
  const handleHold = async () => {
    if (!showtimeId || !selected.length) return;
    setError("");
    setHolding(true);
    try {
      const booking = await holdSeats(showtimeId, selected);
      navigate(`/bookings/${booking.id}`);
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "These seats are no longer available. Please choose again."));
      setHolding(false);
    }
  };
  return (
    <div className="app-shell seats-page">
      <SiteHeader />
      <main className="page">
        <Link className="eyebrow seat-back-link" to={showtime?.movieId ? `/movies/${showtime.movieId}` : "/movies"}>← Back to {showtime?.movie?.name ?? "film listings"}</Link>
        <span className="eyebrow seat-step-label">Step 2 of 3 · Choose your seats</span>
        <h1 className="title">Choose your seats</h1>
        <p className="subtitle">
          Select the seats you want. You’ll see the full price before you continue.
        </p>
        {showtime && <section className="screening-summary" aria-label="Selected screening"><div><span>YOUR SCREENING</span><b>{showtime.movie?.name ?? "Movie"}</b></div><div><span>THEATRE</span><b>{showtime.screen?.theater.name ?? "Cinema"}</b><small>{showtime.screen?.theater.city} · {showtime.screen?.name}</small></div><div><span>DATE &amp; TIME</span><b>{new Date(showtime.startTime).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</b></div></section>}
        {loadError && <div className="error seat-load-error"><span>{loadError}</span><button type="button" onClick={() => setReloadKey((key) => key + 1)}>Try again</button></div>}
        {error && <p className="error">{error}</p>}
        <div className="booking-layout">
          <section>
            <p className="seat-instruction">Tap a seat to select it. Tap again to remove it.</p>
            <div className="screen">SCREEN</div>
            {loading ? <p className="muted">Loading the live seat map…</p> : !loadError && <SeatGrid seats={seats} selectedSeatIds={selected} onToggle={toggleSeat} />}
            {!loading && !loadError && !seats.length && <div className="empty seat-empty"><b>No seats are available for this screening.</b><p>Choose another showtime to see more seats.</p><Link className="btn btn-dark" to={showtime?.movieId ? `/movies/${showtime.movieId}` : "/movies"}>Choose another time</Link></div>}
            <div className="legend">
              <span>
                <i />
                Available
              </span>
              <span>
                <i className="selected" />
                Selected
              </span>
              <span>
                <i className="taken" />
                Unavailable
              </span>
            </div>
            {!!priceBySeatType.length && (
              <div className="seat-prices" aria-label="Seat prices">
                {priceBySeatType.map(([type, price]) => <span key={type}>{type.replace("_", " ")}: <b>₹{price.toLocaleString("en-IN")}</b></span>)}
              </div>
            )}
          </section>
          <aside className="summary-card">
            <h3>Your selection</h3>
            <p>Your seats are held for five minutes after you continue.</p>
            <div className="summary-line">
              <span>Seats</span>
              <b key={selected.join("|")} className="seat-selection-value" aria-live="polite" aria-atomic="true">
              {selectedSeats.length
                  ? selectedSeats
                      .map((s) => `${s.seat.row}${s.seat.number}`)
                      .join(", ")
                  : "Choose seats"}
              </b>
            </div>
            <div className="summary-line">
              <span>Tickets</span>
              <b>{selected.length} × ticket</b>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <b key={total} className="seat-total-value" aria-live="polite" aria-atomic="true">₹{total.toLocaleString("en-IN")}</b>
            </div>
            <button
              className="btn"
              onClick={handleHold}
              disabled={!selected.length || holding}
            >
              {holding ? "Holding these seats…" : selected.length ? `Continue · ₹${total.toLocaleString("en-IN")}` : "Select seats to continue"}
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}
