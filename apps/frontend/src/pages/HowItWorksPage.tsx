import { Link } from "react-router-dom";
import { SiteHeader } from "../components/SiteHeader";

const steps = [
  {
    number: "01",
    icon: "🎬",
    label: "FIND YOUR FILM",
    title: "Start with a story.",
    copy: "Browse what’s playing, search by title or director, and open a film to see the cinemas and showtimes near you.",
    detail: "Film → cinema → showtime",
    points: ["Open a film to read its details.", "Compare available cinemas and screening times.", "Choose a future showtime to open its seat map."],
  },
  {
    number: "02",
    icon: "💺",
    label: "PICK YOUR VIEW",
    title: "Choose your own seat.",
    copy: "The live seat map shows what’s available and the price for each seat. Select the ones you want and review the total before continuing.",
    detail: "Live availability · clear prices",
    points: ["Available seats can be selected; booked or held seats are unavailable.", "Prices are attached to this showtime and may vary by seat type.", "Review selected seat numbers and the total before continuing."],
  },
  {
    number: "03",
    icon: "🎟️",
    label: "MAKE IT YOURS",
    title: "Pay, then settle in.",
    copy: "Continue to secure payment. Your seats are held for five minutes while you pay. Once payment is confirmed, your booking is ready in your account.",
    detail: "Secure checkout · booking confirmation",
    points: ["Sign in or create a customer account to reserve seats.", "Continue to payment to place a five-minute hold on your selection.", "Complete checkout before the hold expires; then check your booking status in your account."],
  },
];

export default function HowItWorksPage() {
  return (
    <div className="app-shell how-page how-detail-v2">
      <SiteHeader />
      <main>
        <section className="how-hero">
          <div className="how-hero-copy">
            <span className="how-kicker"><i /> A BETTER WAY TO BOOK</span>
            <p className="how-overline">RESERVEIT / THE SHORT VERSION</p>
            <h1>From “what’s on?”<br />to <em>“see you there.”</em></h1>
            <p className="how-lede">Three clear steps from finding a film to having your seats confirmed. No guesswork about the view or the price.</p>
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
          <div className="how-section-heading"><div><span className="how-kicker"><i /> THE BOOKING FLOW</span><h2>Easy from the first click.</h2></div><p>Every step shows you what you need to know before you commit.</p></div>
          <div className="how-step-list">
            {steps.map((step) => <article className="how-step" key={step.number}>
              <span className="how-step-number">{step.number}</span>
              <div className="how-step-title"><span>{step.label}</span><h3><i className="how-step-emoji" aria-hidden="true">{step.icon}</i>{step.title}</h3></div>
              <div className="how-step-body"><p>{step.copy}</p><ul>{step.points.map((point) => <li key={point}>{point}</li>)}</ul><small>{step.detail}</small></div>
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
      <footer className="landing-footer"><Link className="brand" to="/movies"><span className="brand-mark"><img src="/reserveit-mark.svg" alt="" /></span>reserveit</Link><span>LESS QUEUE. MORE PREVIEWS.</span><Link to="/login">Sign in ↗</Link></footer>
    </div>
  );
}
