import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Booking } from "../types/types";
import { getBookingById } from "../api/bookings";
import { createOrder, loadRazorpayCheckout, verifyPayment } from "../api/payments";
import { SiteHeader } from "../components/SiteHeader";
import { getErrorMessage } from "../utils/getErrorMessage";

export default function BookingConfirmationPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [loadingError, setLoadingError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!bookingId) return;
    let active = true;
    getBookingById(bookingId)
      .then((result) => { if (active) { setBooking(result); setNow(Date.now()); } })
      .catch((requestError: unknown) => { if (active) setLoadingError(getErrorMessage(requestError, "Could not load this booking.")); });
    return () => { active = false; };
  }, [bookingId, reloadKey]);
  useEffect(() => {
    if (booking?.status !== "PENDING") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [booking?.status]);
  const handlePay = async () => {
    if (!bookingId || !booking) return;
    setError("");
    setPaying(true);
    try {
      const order = await createOrder(bookingId);
      if (!order) throw new Error("Could not create order");
      const RazorpayCheckout = await loadRazorpayCheckout();
      const rzp = new RazorpayCheckout({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "Reservit",
        description: "Movie ticket booking",
        handler: async (response) => {
          try {
            await verifyPayment(response);
            let updated = booking;
            for (let attempt = 0; attempt < 5 && updated.status === "PENDING"; attempt += 1) {
              await new Promise((resolve) => window.setTimeout(resolve, 1500));
              updated = await getBookingById(bookingId);
              setBooking(updated);
              setNow(Date.now());
            }
            if (updated.status === "PENDING") setError("Payment was received. Your booking is still updating; refresh this page in a moment to check its status.");
          } catch (requestError: unknown) {
            setError(getErrorMessage(requestError, "Payment verification failed. Please try again."));
          } finally {
            setPaying(false);
          }
        },
        modal: { ondismiss: () => setPaying(false) },
      });
      rzp.open();
    } catch (requestError: unknown) {
      setError(getErrorMessage(requestError, "Could not start secure payment. Please try again."));
      setPaying(false);
    }
  };
  if (!booking && loadingError)
    return /* Describes this element and its attributes within the view. */<div className="app-shell payment-page">{/* Describes this element and its attributes within the view. */}<SiteHeader />{/* Describes this element and its attributes within the view. */}<main className="page payment-main">{/* Describes this element and its attributes within the view. */}<section className="payment-load-error">{/* Describes this element and its attributes within the view. */}<h1>Booking unavailable</h1>{/* Describes this element and its attributes within the view. */}<p>{/* Evaluates the dynamic content for this view. */}{loadingError}</p>{/* Describes this element and its attributes within the view. */}<button className="btn" type="button" onClick={() => { setLoadingError(""); setReloadKey((key) => key + 1); }}>Try again</button>{/* Describes this element and its attributes within the view. */}<Link to="/account">Go to my account</Link></section></main></div>;
  if (!booking)
    return (
      /* Describes this element and its attributes within the view. */<div className="app-shell">
        {/* Describes this element and its attributes within the view. */}<SiteHeader />
        {/* Describes this element and its attributes within the view. */}<div className="loading">Preparing your booking…</div>
      </div>
    );
  const pending = booking.status === "PENDING";
  const secondsLeft = pending ? Math.max(0, Math.ceil((new Date(booking.expiresAt).getTime() - now) / 1000)) : 0;
  const holdExpired = pending && secondsLeft === 0;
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
              ? "Your seats are held."
              : booking.status === "CONFIRMED"
                ? "You’re going to the movies!"
                : `Booking ${booking.status.toLowerCase()}.`}
          </h1>
          {/* Describes this element and its attributes within the view. */}<p className="subtitle">
            {/* Evaluates the dynamic content for this view. */}{pending
              ? "Complete payment before the hold expires and your seats are all yours."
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
            )}
            {/* Describes this element and its attributes within the view. */}<div className="summary-total">
              {/* Describes this element and its attributes within the view. */}<span>Total</span>
              {/* Describes this element and its attributes within the view. */}<b>₹{/* Evaluates the dynamic content for this view. */}{booking.totalAmount.toLocaleString("en-IN")}</b>
            </div>
            {/* Evaluates the dynamic content for this view. */}{error && /* Describes this element and its attributes within the view. */<p className="error">{/* Evaluates the dynamic content for this view. */}{error}</p>}
            {/* Evaluates the dynamic content for this view. */}{pending ? (
              <>
                {/* Describes this element and its attributes within the view. */}<button className="btn" onClick={handlePay} disabled={paying || holdExpired}>
                  {/* Evaluates the dynamic content for this view. */}{paying ? "Verifying payment…" : holdExpired ? "Seat hold expired" : "Pay securely now →"}
                </button>
                {/* Evaluates the dynamic content for this view. */}{holdExpired && /* Describes this element and its attributes within the view. */<Link className="hold-reselect" to="/movies">Browse showtimes and choose seats again</Link>}
              </>
            ) : (
              /* Describes this element and its attributes within the view. */<Link className="btn" to="/movies">
                {/* Identifies the text rendered in this view. */}Browse more films
              </Link>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
