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
    return <div className="app-shell payment-page"><SiteHeader /><main className="page payment-main"><section className="payment-load-error"><h1>Booking unavailable</h1><p>{loadingError}</p><button className="btn" type="button" onClick={() => { setLoadingError(""); setReloadKey((key) => key + 1); }}>Try again</button><Link to="/account">Go to my account</Link></section></main></div>;
  if (!booking)
    return (
      <div className="app-shell">
        <SiteHeader />
        <div className="loading">Preparing your booking…</div>
      </div>
    );
  const pending = booking.status === "PENDING";
  const secondsLeft = pending ? Math.max(0, Math.ceil((new Date(booking.expiresAt).getTime() - now) / 1000)) : 0;
  const holdExpired = pending && secondsLeft === 0;
  return (
    <div className="app-shell payment-page">
      <SiteHeader />
      <main className="page payment-main">
        <section className="confirmation">
          <div className="confirmation-icon">
            {pending ? "◷" : booking.status === "CONFIRMED" ? "✓" : "!"}
          </div>
          <span className="eyebrow">
            {pending ? "Almost there" : "Booking status"}
          </span>
          <h1 className="title">
            {pending
              ? "Your seats are held."
              : booking.status === "CONFIRMED"
                ? "You’re going to the movies!"
                : `Booking ${booking.status.toLowerCase()}.`}
          </h1>
          <p className="subtitle">
            {pending
              ? "Complete payment before the hold expires and your seats are all yours."
              : "Keep this confirmation handy for your visit to the theatre."}
          </p>
          {booking.showtime && <div className="confirmation-screening"><b>{booking.showtime.movie.name}</b><span>{booking.showtime.screen.theater.name}, {booking.showtime.screen.theater.city} · {booking.showtime.screen.name}</span><span>{new Date(booking.showtime.startTime).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>{booking.bookingSeats?.length ? <span>Seats {booking.bookingSeats.map((item) => `${item.seat.row}${item.seat.number}`).join(", ")}</span> : null}</div>}
          <div className="confirmation-card">
            <div className="booking-id">
              <span>BOOKING REFERENCE</span>
              <b>#{booking.id.slice(-8).toUpperCase()}</b>
            </div>
            <div className="summary-line">
              <span>Status</span>
              <b>{booking.status}</b>
            </div>
            {pending && (
              <div className="summary-line">
                <span>Hold expires</span>
                <b className={holdExpired ? "hold-expired" : "hold-countdown"}>{holdExpired ? "Hold expired" : `${Math.floor(secondsLeft / 60).toString().padStart(2, "0")}:${(secondsLeft % 60).toString().padStart(2, "0")} left`}</b>
              </div>
            )}
            <div className="summary-total">
              <span>Total</span>
              <b>₹{booking.totalAmount.toLocaleString("en-IN")}</b>
            </div>
            {error && <p className="error">{error}</p>}
            {pending ? (
              <>
                <button className="btn" onClick={handlePay} disabled={paying || holdExpired}>
                  {paying ? "Verifying payment…" : holdExpired ? "Seat hold expired" : "Pay securely now →"}
                </button>
                {holdExpired && <Link className="hold-reselect" to="/movies">Browse showtimes and choose seats again</Link>}
              </>
            ) : (
              <Link className="btn" to="/movies">
                Browse more films
              </Link>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
