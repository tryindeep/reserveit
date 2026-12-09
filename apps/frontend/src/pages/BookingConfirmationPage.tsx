// Imports a dependency used by this component.
import { useEffect, useState } from "react";
// Imports a dependency used by this component.
import { Link, useParams } from "react-router-dom";
// Imports a dependency used by this component.
import type { Booking } from "../types/types";
// Imports a dependency used by this component.
import { getBookingById } from "../api/bookings";
// Imports a dependency used by this component.
import { createOrder, loadRazorpayCheckout, verifyPayment } from "../api/payments";
// Imports a dependency used by this component.
import { SiteHeader } from "../components/SiteHeader";
// Imports a dependency used by this component.
import { getErrorMessage } from "../utils/getErrorMessage";

// Performs the next step in this component’s behavior.
export default function BookingConfirmationPage() {
  // Declares this component value or its supporting type.
  const { bookingId } = useParams<{ bookingId: string }>();
  // Declares this component value or its supporting type.
  const [booking, setBooking] = useState<Booking | null>(null);
  // Declares this component value or its supporting type.
  const [paying, setPaying] = useState(false);
  // Declares this component value or its supporting type.
  const [error, setError] = useState("");
  // Declares this component value or its supporting type.
  const [loadingError, setLoadingError] = useState("");
  // Declares this component value or its supporting type.
  const [reloadKey, setReloadKey] = useState(0);
  // Declares this component value or its supporting type.
  const [now, setNow] = useState(0);
  // Performs the next step in this component’s behavior.
  useEffect(() => {
    // Controls this component’s state or error flow.
    if (!bookingId) return;
    // Performs the next step in this component’s behavior.
    let active = true;
    // Performs the next step in this component’s behavior.
    getBookingById(bookingId)
      // Performs the next step in this component’s behavior.
      .then((result) => { if (active) { setBooking(result); setNow(Date.now()); } })
      // Performs the next step in this component’s behavior.
      .catch((requestError: unknown) => { if (active) setLoadingError(getErrorMessage(requestError, "Could not load this booking.")); });
    // Returns the component output to React.
    return () => { active = false; };
  // Closes the surrounding component expression.
  }, [bookingId, reloadKey]);
  // Performs the next step in this component’s behavior.
  useEffect(() => {
    // Controls this component’s state or error flow.
    if (booking?.status !== "PENDING") return;
    // Declares this component value or its supporting type.
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    // Returns the component output to React.
    return () => window.clearInterval(timer);
  // Closes the surrounding component expression.
  }, [booking?.status]);
  // Declares this component value or its supporting type.
  const handlePay = async () => {
    // Controls this component’s state or error flow.
    if (!bookingId || !booking) return;
    // Performs the next step in this component’s behavior.
    setError("");
    // Performs the next step in this component’s behavior.
    setPaying(true);
    // Controls this component’s state or error flow.
    try {
      // Declares this component value or its supporting type.
      const order = await createOrder(bookingId);
      // Controls this component’s state or error flow.
      if (!order) throw new Error("Could not create order");
      // Declares this component value or its supporting type.
      const RazorpayCheckout = await loadRazorpayCheckout();
      // Declares this component value or its supporting type.
      const rzp = new RazorpayCheckout({
        // Performs the next step in this component’s behavior.
        key: order.keyId,
        // Performs the next step in this component’s behavior.
        order_id: order.orderId,
        // Performs the next step in this component’s behavior.
        amount: order.amount,
        // Performs the next step in this component’s behavior.
        currency: order.currency,
        // Performs the next step in this component’s behavior.
        name: "Reservit",
        // Performs the next step in this component’s behavior.
        description: "Movie ticket booking",
        // Performs the next step in this component’s behavior.
        handler: async (response) => {
          // Controls this component’s state or error flow.
          try {
            // Performs the next step in this component’s behavior.
            await verifyPayment(response);
            // Performs the next step in this component’s behavior.
            let updated = booking;
            // Performs the next step in this component’s behavior.
            for (let attempt = 0; attempt < 5 && updated.status === "PENDING"; attempt += 1) {
              // Performs the next step in this component’s behavior.
              await new Promise((resolve) => window.setTimeout(resolve, 1500));
              // Performs the next step in this component’s behavior.
              updated = await getBookingById(bookingId);
              // Performs the next step in this component’s behavior.
              setBooking(updated);
              // Performs the next step in this component’s behavior.
              setNow(Date.now());
            // Closes the surrounding component expression.
            }
            // Controls this component’s state or error flow.
            if (updated.status === "PENDING") setError("Payment was received. Your booking is still updating; refresh this page in a moment to check its status.");
          // Closes the surrounding component expression.
          } catch (requestError: unknown) {
            // Performs the next step in this component’s behavior.
            setError(getErrorMessage(requestError, "Payment verification failed. Please try again."));
          // Closes the surrounding component expression.
          } finally {
            // Performs the next step in this component’s behavior.
            setPaying(false);
          // Closes the surrounding component expression.
          }
        // Closes the surrounding component expression.
        },
        // Performs the next step in this component’s behavior.
        modal: { ondismiss: () => setPaying(false) },
      // Closes the surrounding component expression.
      });
      // Performs the next step in this component’s behavior.
      rzp.open();
    // Closes the surrounding component expression.
    } catch (requestError: unknown) {
      // Performs the next step in this component’s behavior.
      setError(getErrorMessage(requestError, "Could not start secure payment. Please try again."));
      // Performs the next step in this component’s behavior.
      setPaying(false);
    // Closes the surrounding component expression.
    }
  // Closes the surrounding component expression.
  };
  // Controls this component’s state or error flow.
  if (!booking && loadingError)
    return /* Describes this element and its attributes within the view. */<div className="app-shell payment-page">{/* Describes this element and its attributes within the view. */}<SiteHeader />{/* Describes this element and its attributes within the view. */}<main className="page payment-main">{/* Describes this element and its attributes within the view. */}<section className="payment-load-error">{/* Describes this element and its attributes within the view. */}<h1>Booking unavailable</h1>{/* Describes this element and its attributes within the view. */}<p>{/* Evaluates the dynamic content for this view. */}{loadingError}</p>{/* Describes this element and its attributes within the view. */}<button className="btn" type="button" onClick={() => { setLoadingError(""); setReloadKey((key) => key + 1); }}>Try again</button>{/* Describes this element and its attributes within the view. */}<Link to="/account">Go to my account</Link></section></main></div>;
  // Controls this component’s state or error flow.
  if (!booking)
    // Returns the component output to React.
    return (
      /* Describes this element and its attributes within the view. */<div className="app-shell">
        {/* Describes this element and its attributes within the view. */}<SiteHeader />
        {/* Describes this element and its attributes within the view. */}<div className="loading">Preparing your booking…</div>
      </div>
    // Closes the surrounding component expression.
    );
  // Declares this component value or its supporting type.
  const pending = booking.status === "PENDING";
  // Declares this component value or its supporting type.
  const secondsLeft = pending ? Math.max(0, Math.ceil((new Date(booking.expiresAt).getTime() - now) / 1000)) : 0;
  // Declares this component value or its supporting type.
  const holdExpired = pending && secondsLeft === 0;
  // Returns the component output to React.
  return (
    /* Describes this element and its attributes within the view. */<div className="app-shell payment-page">
      {/* Describes this element and its attributes within the view. */}<SiteHeader />
      {/* Describes this element and its attributes within the view. */}<main className="page payment-main">
        {/* Describes this element and its attributes within the view. */}<section className="confirmation">
          {/* Describes this element and its attributes within the view. */}<div className="confirmation-icon">
            {/* Evaluates the dynamic content for this view. */}{pending ? "◷" : booking.status === "CONFIRMED" ? "✓" : "!"}
          </div>
          {/* Describes this element and its attributes within the view. */}<span className="eyebrow">
            {/* Evaluates the dynamic content for this view. */}{pending ? "Almost there" : "Booking status"}
          </span>
          {/* Describes this element and its attributes within the view. */}<h1 className="title">
            {/* Evaluates the dynamic content for this view. */}{pending
              // Performs the next step in this component’s behavior.
              ? "Your seats are held."
              // Performs the next step in this component’s behavior.
              : booking.status === "CONFIRMED"
                // Performs the next step in this component’s behavior.
                ? "You’re going to the movies!"
                // Performs the next step in this component’s behavior.
                : `Booking ${booking.status.toLowerCase()}.`}
          </h1>
          {/* Describes this element and its attributes within the view. */}<p className="subtitle">
            {/* Evaluates the dynamic content for this view. */}{pending
              // Performs the next step in this component’s behavior.
              ? "Complete payment before the hold expires and your seats are all yours."
              // Performs the next step in this component’s behavior.
              : "Keep this confirmation handy for your visit to the theatre."}
          </p>
          {/* Evaluates the dynamic content for this view. */}{booking.showtime && /* Describes this element and its attributes within the view. */<div className="confirmation-screening">{/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{booking.showtime.movie.name}</b>{/* Describes this element and its attributes within the view. */}<span>{/* Evaluates the dynamic content for this view. */}{booking.showtime.screen.theater.name}, {/* Evaluates the dynamic content for this view. */}{booking.showtime.screen.theater.city} · {/* Evaluates the dynamic content for this view. */}{booking.showtime.screen.name}</span>{/* Describes this element and its attributes within the view. */}<span>{/* Evaluates the dynamic content for this view. */}{new Date(booking.showtime.startTime).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>{/* Evaluates the dynamic content for this view. */}{booking.bookingSeats?.length ? /* Describes this element and its attributes within the view. */<span>Seats {/* Evaluates the dynamic content for this view. */}{booking.bookingSeats.map((item) => `${item.seat.row}${item.seat.number}`).join(", ")}</span> : null}</div>}
          {/* Describes this element and its attributes within the view. */}<div className="confirmation-card">
            {/* Describes this element and its attributes within the view. */}<div className="booking-id">
              {/* Describes this element and its attributes within the view. */}<span>BOOKING REFERENCE</span>
              {/* Describes this element and its attributes within the view. */}<b>#{/* Evaluates the dynamic content for this view. */}{booking.id.slice(-8).toUpperCase()}</b>
            </div>
            {/* Describes this element and its attributes within the view. */}<div className="summary-line">
              {/* Describes this element and its attributes within the view. */}<span>Status</span>
              {/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{booking.status}</b>
            </div>
            {/* Evaluates the dynamic content for this view. */}{pending && (
              /* Describes this element and its attributes within the view. */<div className="summary-line">
                {/* Describes this element and its attributes within the view. */}<span>Hold expires</span>
                {/* Describes this element and its attributes within the view. */}<b className={holdExpired ? "hold-expired" : "hold-countdown"}>{/* Evaluates the dynamic content for this view. */}{holdExpired ? "Hold expired" : `${Math.floor(secondsLeft / 60).toString().padStart(2, "0")}:${(secondsLeft % 60).toString().padStart(2, "0")} left`}</b>
              </div>
            // Closes the surrounding component expression.
            )}
            {/* Describes this element and its attributes within the view. */}<div className="summary-total">
              {/* Describes this element and its attributes within the view. */}<span>Total</span>
              {/* Describes this element and its attributes within the view. */}<b>₹{/* Evaluates the dynamic content for this view. */}{booking.totalAmount.toLocaleString("en-IN")}</b>
            </div>
            {/* Evaluates the dynamic content for this view. */}{error && /* Describes this element and its attributes within the view. */<p className="error">{/* Evaluates the dynamic content for this view. */}{error}</p>}
            {/* Evaluates the dynamic content for this view. */}{pending ? (
              // Performs the next step in this component’s behavior.
              <>
                {/* Describes this element and its attributes within the view. */}<button className="btn" onClick={handlePay} disabled={paying || holdExpired}>
                  {/* Evaluates the dynamic content for this view. */}{paying ? "Verifying payment…" : holdExpired ? "Seat hold expired" : "Pay securely now →"}
                </button>
                {/* Evaluates the dynamic content for this view. */}{holdExpired && /* Describes this element and its attributes within the view. */<Link className="hold-reselect" to="/movies">Browse showtimes and choose seats again</Link>}
              // Performs the next step in this component’s behavior.
              </>
            // Closes the surrounding component expression.
            ) : (
              /* Describes this element and its attributes within the view. */<Link className="btn" to="/movies">
                {/* Identifies the text rendered in this view. */}Browse more films
              </Link>
            // Closes the surrounding component expression.
            )}
          </div>
        </section>
      </main>
    </div>
  // Closes the surrounding component expression.
  );
// Closes the surrounding component expression.
}
