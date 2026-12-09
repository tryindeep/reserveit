// Imports a dependency used by this component.
import { Link, useNavigate, useParams } from "react-router-dom";
// Imports a dependency used by this component.
import type { Showtime, ShowtimeSeat } from "../types/types";
// Imports a dependency used by this component.
import { useEffect, useMemo, useState } from "react";
// Imports a dependency used by this component.
import { getShowtime, getShowtimeSeats } from "../api/showtimes";
// Imports a dependency used by this component.
import { holdSeats } from "../api/bookings";
// Imports a dependency used by this component.
import { SeatGrid } from "../components/SeatGrid";
// Imports a dependency used by this component.
import { SiteHeader } from "../components/SiteHeader";
// Imports a dependency used by this component.
import { getErrorMessage } from "../utils/getErrorMessage";
// Performs the next step in this component’s behavior.
export default function SeatPickerPage() {
  // Declares this component value or its supporting type.
  const { showtimeId } = useParams<{ showtimeId: string }>();
  // Declares this component value or its supporting type.
  const [loaded, setLoaded] = useState<{ showtimeId: string; attempt: number; showtime: Showtime | null; seats: ShowtimeSeat[]; error?: string } | null>(null);
  // Declares this component value or its supporting type.
  const [selected, setSelected] = useState<string[]>([]);
  // Declares this component value or its supporting type.
  const [error, setError] = useState("");
  // Declares this component value or its supporting type.
  const [reloadKey, setReloadKey] = useState(0);
  // Declares this component value or its supporting type.
  const [holding, setHolding] = useState(false);
  // Declares this component value or its supporting type.
  const navigate = useNavigate();
  // Performs the next step in this component’s behavior.
  useEffect(() => {
    // Controls this component’s state or error flow.
    if (!showtimeId) return;
    // Performs the next step in this component’s behavior.
    let active = true;
    // Performs the next step in this component’s behavior.
    Promise.all([getShowtime(showtimeId), getShowtimeSeats(showtimeId)])
      // Performs the next step in this component’s behavior.
      .then(([nextShowtime, nextSeats]) => {
        // Controls this component’s state or error flow.
        if (!active) return;
        // Performs the next step in this component’s behavior.
        setLoaded({ showtimeId, attempt: reloadKey, showtime: nextShowtime, seats: nextSeats });
        // Performs the next step in this component’s behavior.
        setSelected([]);
      // Closes the surrounding component expression.
      })
      // Performs the next step in this component’s behavior.
      .catch(() => {
        // Controls this component’s state or error flow.
        if (active) setLoaded({ showtimeId, attempt: reloadKey, showtime: null, seats: [], error: "We couldn’t load this screening. Check your connection and try again." });
      // Closes the surrounding component expression.
      });
    // Returns the component output to React.
    return () => { active = false; };
  // Closes the surrounding component expression.
  }, [showtimeId, reloadKey]);
  // Declares this component value or its supporting type.
  const current = loaded && loaded.showtimeId === showtimeId && loaded.attempt === reloadKey ? loaded : null;
  // Declares this component value or its supporting type.
  const loading = current === null;
  // Declares this component value or its supporting type.
  const showtime = current?.showtime ?? null;
  // Declares this component value or its supporting type.
  const seats = useMemo(() => current?.seats ?? [], [current]);
  // Declares this component value or its supporting type.
  const loadError = current?.error ?? "";
  // Declares this component value or its supporting type.
  const selectedSeats = useMemo(
    // Performs the next step in this component’s behavior.
    () => seats.filter((s) => selected.includes(s.seatId)),
    // Performs the next step in this component’s behavior.
    [seats, selected],
  // Closes the surrounding component expression.
  );
  // Declares this component value or its supporting type.
  const total = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  // Declares this component value or its supporting type.
  const priceBySeatType = useMemo(() => {
    // Declares this component value or its supporting type.
    const prices = new Map<string, number>();
    // Performs the next step in this component’s behavior.
    seats.forEach((seat) => prices.set(seat.seat.seatType, seat.price));
    // Returns the component output to React.
    return [...prices.entries()];
  // Closes the surrounding component expression.
  }, [seats]);
  // Declares this component value or its supporting type.
  const toggleSeat = (id: string) =>
    // Performs the next step in this component’s behavior.
    setSelected((prev) =>
      // Performs the next step in this component’s behavior.
      prev.includes(id)
        // Performs the next step in this component’s behavior.
        ? prev.filter((seatId) => seatId !== id)
        // Performs the next step in this component’s behavior.
        : [...prev, id],
    // Closes the surrounding component expression.
    );
  // Declares this component value or its supporting type.
  const handleHold = async () => {
    // Controls this component’s state or error flow.
    if (!showtimeId || !selected.length) return;
    // Performs the next step in this component’s behavior.
    setError("");
    // Performs the next step in this component’s behavior.
    setHolding(true);
    // Controls this component’s state or error flow.
    try {
      // Declares this component value or its supporting type.
      const booking = await holdSeats(showtimeId, selected);
      // Performs the next step in this component’s behavior.
      navigate(`/bookings/${booking.id}`);
    // Closes the surrounding component expression.
    } catch (requestError: unknown) {
      // Performs the next step in this component’s behavior.
      setError(getErrorMessage(requestError, "These seats are no longer available. Please choose again."));
      // Performs the next step in this component’s behavior.
      setHolding(false);
    // Closes the surrounding component expression.
    }
  // Closes the surrounding component expression.
  };
  // Returns the component output to React.
  return (
    /* Describes this element and its attributes within the view. */<div className="app-shell seats-page">
      {/* Describes this element and its attributes within the view. */}<SiteHeader />
      {/* Describes this element and its attributes within the view. */}<main className="page">
        {/* Describes this element and its attributes within the view. */}<Link className="eyebrow seat-back-link" to={showtime?.movieId ? `/movies/${showtime.movieId}` : "/movies"}>← Back to {/* Evaluates the dynamic content for this view. */}{showtime?.movie?.name ?? "film listings"}</Link>
        {/* Describes this element and its attributes within the view. */}<span className="eyebrow seat-step-label">Step 2 of 3 · Choose your seats</span>
        {/* Describes this element and its attributes within the view. */}<h1 className="title">Choose your seats</h1>
        {/* Describes this element and its attributes within the view. */}<p className="subtitle">
          {/* Identifies the text rendered in this view. */}Select the seats you want. You’ll see the full price before you continue.
        </p>
        {/* Evaluates the dynamic content for this view. */}{showtime && /* Describes this element and its attributes within the view. */<section className="screening-summary" aria-label="Selected screening">{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<span>YOUR SCREENING</span>{/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{showtime.movie?.name ?? "Movie"}</b></div>{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<span>THEATRE</span>{/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{showtime.screen?.theater.name ?? "Cinema"}</b>{/* Describes this element and its attributes within the view. */}<small>{/* Evaluates the dynamic content for this view. */}{showtime.screen?.theater.city} · {/* Evaluates the dynamic content for this view. */}{showtime.screen?.name}</small></div>{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<span>DATE &amp; TIME</span>{/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{new Date(showtime.startTime).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</b></div></section>}
        {/* Evaluates the dynamic content for this view. */}{loadError && /* Describes this element and its attributes within the view. */<div className="error seat-load-error">{/* Describes this element and its attributes within the view. */}<span>{/* Evaluates the dynamic content for this view. */}{loadError}</span>{/* Describes this element and its attributes within the view. */}<button type="button" onClick={() => setReloadKey((key) => key + 1)}>Try again</button></div>}
        {/* Evaluates the dynamic content for this view. */}{error && /* Describes this element and its attributes within the view. */<p className="error">{/* Evaluates the dynamic content for this view. */}{error}</p>}
        {/* Describes this element and its attributes within the view. */}<div className="booking-layout">
          {/* Describes this element and its attributes within the view. */}<section>
            {/* Describes this element and its attributes within the view. */}<p className="seat-instruction">Tap a seat to select it. Tap again to remove it.</p>
            {/* Describes this element and its attributes within the view. */}<div className="screen">SCREEN</div>
            {/* Evaluates the dynamic content for this view. */}{loading ? /* Describes this element and its attributes within the view. */<p className="muted">Loading the live seat map…</p> : !loadError && /* Describes this element and its attributes within the view. */<SeatGrid seats={seats} selectedSeatIds={selected} onToggle={toggleSeat} />}
            {/* Evaluates the dynamic content for this view. */}{!loading && !loadError && !seats.length && /* Describes this element and its attributes within the view. */<div className="empty seat-empty">{/* Describes this element and its attributes within the view. */}<b>No seats are available for this screening.</b>{/* Describes this element and its attributes within the view. */}<p>Choose another showtime to see more seats.</p>{/* Describes this element and its attributes within the view. */}<Link className="btn btn-dark" to={showtime?.movieId ? `/movies/${showtime.movieId}` : "/movies"}>Choose another time</Link></div>}
            {/* Describes this element and its attributes within the view. */}<div className="legend">
              {/* Describes this element and its attributes within the view. */}<span>
                {/* Describes this element and its attributes within the view. */}<i />
                {/* Identifies the text rendered in this view. */}Available
              </span>
              {/* Describes this element and its attributes within the view. */}<span>
                {/* Describes this element and its attributes within the view. */}<i className="selected" />
                {/* Identifies the text rendered in this view. */}Selected
              </span>
              {/* Describes this element and its attributes within the view. */}<span>
                {/* Describes this element and its attributes within the view. */}<i className="taken" />
                {/* Identifies the text rendered in this view. */}Unavailable
              </span>
            </div>
            {/* Evaluates the dynamic content for this view. */}{!!priceBySeatType.length && (
              /* Describes this element and its attributes within the view. */<div className="seat-prices" aria-label="Seat prices">
                {/* Evaluates the dynamic content for this view. */}{priceBySeatType.map(([type, price]) => /* Describes this element and its attributes within the view. */<span key={type}>{/* Evaluates the dynamic content for this view. */}{type.replace("_", " ")}: {/* Describes this element and its attributes within the view. */}<b>₹{/* Evaluates the dynamic content for this view. */}{price.toLocaleString("en-IN")}</b></span>)}
              </div>
            // Closes the surrounding component expression.
            )}
          </section>
          {/* Describes this element and its attributes within the view. */}<aside className="summary-card">
            {/* Describes this element and its attributes within the view. */}<h3>Your selection</h3>
            {/* Describes this element and its attributes within the view. */}<p>Your seats are held for five minutes after you continue.</p>
            {/* Describes this element and its attributes within the view. */}<div className="summary-line">
              {/* Describes this element and its attributes within the view. */}<span>Seats</span>
              {/* Describes this element and its attributes within the view. */}<b key={selected.join("|")} className="seat-selection-value" aria-live="polite" aria-atomic="true">
              {/* Evaluates the dynamic content for this view. */}{selectedSeats.length
                  // Performs the next step in this component’s behavior.
                  ? selectedSeats
                      // Performs the next step in this component’s behavior.
                      .map((s) => `${s.seat.row}${s.seat.number}`)
                      // Performs the next step in this component’s behavior.
                      .join(", ")
                  // Performs the next step in this component’s behavior.
                  : "Choose seats"}
              </b>
            </div>
            {/* Describes this element and its attributes within the view. */}<div className="summary-line">
              {/* Describes this element and its attributes within the view. */}<span>Tickets</span>
              {/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{selected.length} × ticket</b>
            </div>
            {/* Describes this element and its attributes within the view. */}<div className="summary-total">
              {/* Describes this element and its attributes within the view. */}<span>Total</span>
              {/* Describes this element and its attributes within the view. */}<b key={total} className="seat-total-value" aria-live="polite" aria-atomic="true">₹{/* Evaluates the dynamic content for this view. */}{total.toLocaleString("en-IN")}</b>
            </div>
            {/* Describes this element and its attributes within the view. */}<button
              className="btn"
              onClick={handleHold}
              disabled={!selected.length || holding}
            >
              {/* Evaluates the dynamic content for this view. */}{holding ? "Holding these seats…" : selected.length ? `Continue · ₹${total.toLocaleString("en-IN")}` : "Select seats to continue"}
            </button>
          </aside>
        </div>
      </main>
    </div>
  // Closes the surrounding component expression.
  );
// Closes the surrounding component expression.
}
