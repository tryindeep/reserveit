import { Link } from "react-router-dom";
import { BrandLogo } from "../components/BrandLogo";
import { SiteHeader } from "../components/SiteHeader";

const steps = [
  {
    number: "01",
    title: "Find a film",
    copy: "Browse nearby films and showtimes.",
  },
  {
    number: "02",
    title: "Choose seats",
    copy: "See availability and price before booking.",
  },
  {
    number: "03",
    title: "Confirm booking",
    copy: "Pay securely and get your ticket.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="app-shell how-page how-detail-v2">
      <SiteHeader />
      <main>
        <section className="how-hero">
          <div className="how-hero-copy">
            <span className="how-kicker"><i /> BOOKING, MADE SIMPLE</span>
            <h1>Pick a film.<br /><em>We’ll save your seat.</em></h1>
            <p className="how-lede">Choose a film, pick your seats, and pay securely. Your booking is ready in minutes.</p>
            <Link className="how-primary" to="/movies">Browse films <span>↗</span></Link>
          </div>
          <div className="how-route-card" aria-label="Booking flow">
            <span>YOUR BOOKING, AT A GLANCE</span>
            <div><b>01</b><p>Choose a film</p><i>↓</i></div>
            <div><b>02</b><p>Select your seats</p><i>↓</i></div>
            <div><b>03</b><p>Pay and confirm</p><i>✓</i></div>
            <small>THEN? JUST SHOW UP.</small>
          </div>
        </section>

        <section className="how-steps-section">
          <div className="how-section-heading"><div><span className="how-kicker"><i /> THE BOOKING FLOW</span><h2>Book in three steps.</h2></div></div>
          <div className="how-step-list">
            {steps.map((step) => <article className="how-step" key={step.number}>
              <span className="how-step-number">{step.number}</span>
              <div className="how-step-title"><h3>{step.title}</h3></div>
              <div className="how-step-body"><p>{step.copy}</p></div>
            </article>)}
          </div>
        </section>

        <section className="how-checkout">
          <div className="how-checkout-heading"><span className="how-kicker"><i /> AFTER YOU SELECT SEATS</span><h2>Here’s what happens<br />when you continue.</h2><p>Seat selection does not reserve seats by itself. The hold begins when you continue and the booking is created.</p></div>
          <div className="how-checkout-list">
            <article><span>⏱️ 01 / HOLD</span><div><h3>Your seats are held for five minutes.</h3><p>ReserveIt temporarily marks your chosen seats as locked so another customer cannot book them while you finish checkout.</p></div></article>
            <article><span>💳 02 / PAYMENT</span><div><h3>Complete payment before the timer ends.</h3><p>Pay through the secure payment window. If you close checkout or the hold expires before payment completes, the seats can become available again.</p></div></article>
            <article><span>✅ 03 / CONFIRMATION</span><div><h3>Check that the booking is confirmed.</h3><p>A successful payment updates your booking. You can return to your account to see the booking, showtime, theatre, and seat numbers.</p></div></article>
          </div>
        </section>

        <section className="how-seat-note"><span className="how-kicker"><i /> THE SEAT MAP, EXPLAINED</span><div><h2>Screen seats.<br /><em>Showtime availability.</em></h2><p>A theatre partner creates physical seats once for each screen. When a showtime is published, ReserveIt creates a separate availability and price record for every seat at that screening. Booking seat A1 for one showtime does not book A1 for every other showtime.</p></div><Link to="/movies">Find a showtime <span>↗</span></Link></section>

        <section className="how-setup-section">
          <div className="how-section-heading"><div><span className="how-kicker"><i /> HOW A SCREENING GETS LISTED</span><h2>Behind every showtime.</h2></div><p>There are a few setup steps before a customer can choose seats.</p></div>
          <div className="how-setup-grid">
            <article><span>🎞️ ADMIN / FILM CATALOGUE</span><b>01</b><h3>Publish a film and assign it to a theatre.</h3><p>The film must be in the catalogue and assigned to the theatre before its partner can schedule it there.</p></article>
            <article><span>🏛️ THEATRE PARTNER / VENUE</span><b>02</b><h3>Create a theatre, screen, and seat layout.</h3><p>Choose a screen name, capacity, seats per row, and screen type. Creating the screen generates its physical seat list.</p></article>
            <article><span>📅 THEATRE PARTNER / SCHEDULE</span><b>03</b><h3>Publish a future time and ticket price.</h3><p>Select the assigned film and screen, then set the start time and base ticket price. This creates the seat map for that showtime.</p></article>
          </div>
        </section>

        <section className="how-partner-cta"><div><span className="how-kicker"><i /> FOR CINEMA TEAMS</span><h2>Ready to list<br />your showtimes?</h2><p>Apply for a partner account. After approval, set up your theatre, screens, generated seats, and screenings.</p></div><Link to="/login?mode=partner">Register as a partner <span>↗</span></Link></section>
      </main>
      <footer className="landing-footer"><Link className="brand" to="/movies"><BrandLogo /></Link><span>LESS QUEUE. MORE PREVIEWS.</span><Link to="/login">Sign in ↗</Link></footer>
    </div>
  );
}
