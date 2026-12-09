// Imports a dependency used by this component.
import { Link } from "react-router-dom";
// Imports a dependency used by this component.
import { BrandLogo } from "../components/BrandLogo";
// Imports a dependency used by this component.
import { SiteHeader } from "../components/SiteHeader";

// Declares this component value or its supporting type.
const steps = [
  // Performs the next step in this component’s behavior.
  {
    // Performs the next step in this component’s behavior.
    number: "01",
    // Performs the next step in this component’s behavior.
    title: "Find a film",
    // Performs the next step in this component’s behavior.
    copy: "Browse nearby films and showtimes.",
  // Closes the surrounding component expression.
  },
  // Performs the next step in this component’s behavior.
  {
    // Performs the next step in this component’s behavior.
    number: "02",
    // Performs the next step in this component’s behavior.
    title: "Choose seats",
    // Performs the next step in this component’s behavior.
    copy: "See availability and price before booking.",
  // Closes the surrounding component expression.
  },
  // Performs the next step in this component’s behavior.
  {
    // Performs the next step in this component’s behavior.
    number: "03",
    // Performs the next step in this component’s behavior.
    title: "Confirm booking",
    // Performs the next step in this component’s behavior.
    copy: "Pay securely and get your ticket.",
  // Closes the surrounding component expression.
  },
// Closes the surrounding component expression.
];

// Performs the next step in this component’s behavior.
export default function HowItWorksPage() {
  // Returns the component output to React.
  return (
    /* Describes this element and its attributes within the view. */<div className="app-shell how-page how-detail-v2">
      {/* Describes this element and its attributes within the view. */}<SiteHeader />
      {/* Describes this element and its attributes within the view. */}<main>
        {/* Describes this element and its attributes within the view. */}<section className="how-hero">
          {/* Describes this element and its attributes within the view. */}<div className="how-hero-copy">
            {/* Describes this element and its attributes within the view. */}<span className="how-kicker">{/* Describes this element and its attributes within the view. */}<i /> BOOKING, MADE SIMPLE</span>
            {/* Describes this element and its attributes within the view. */}<h1>Pick a film.{/* Describes this element and its attributes within the view. */}<br />{/* Describes this element and its attributes within the view. */}<em>We’ll save your seat.</em></h1>
            {/* Describes this element and its attributes within the view. */}<p className="how-lede">Choose a film, pick your seats, and pay securely. Your booking is ready in minutes.</p>
            {/* Describes this element and its attributes within the view. */}<Link className="how-primary" to="/movies">Browse films {/* Describes this element and its attributes within the view. */}<span>↗</span></Link>
          </div>
          {/* Describes this element and its attributes within the view. */}<div className="how-route-card" aria-label="Booking flow">
            {/* Describes this element and its attributes within the view. */}<span>YOUR BOOKING, AT A GLANCE</span>
            {/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<b>01</b>{/* Describes this element and its attributes within the view. */}<p>Choose a film</p>{/* Describes this element and its attributes within the view. */}<i>↓</i></div>
            {/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<b>02</b>{/* Describes this element and its attributes within the view. */}<p>Select your seats</p>{/* Describes this element and its attributes within the view. */}<i>↓</i></div>
            {/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<b>03</b>{/* Describes this element and its attributes within the view. */}<p>Pay and confirm</p>{/* Describes this element and its attributes within the view. */}<i>✓</i></div>
            {/* Describes this element and its attributes within the view. */}<small>THEN? JUST SHOW UP.</small>
          </div>
        </section>

        {/* Describes this element and its attributes within the view. */}<section className="how-steps-section">
          {/* Describes this element and its attributes within the view. */}<div className="how-section-heading">{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<span className="how-kicker">{/* Describes this element and its attributes within the view. */}<i /> THE BOOKING FLOW</span>{/* Describes this element and its attributes within the view. */}<h2>Book in three steps.</h2></div></div>
          {/* Describes this element and its attributes within the view. */}<div className="how-step-list">
            {/* Evaluates the dynamic content for this view. */}{steps.map((step) => /* Describes this element and its attributes within the view. */<article className="how-step" key={step.number}>
              {/* Describes this element and its attributes within the view. */}<span className="how-step-number">{/* Evaluates the dynamic content for this view. */}{step.number}</span>
              {/* Describes this element and its attributes within the view. */}<div className="how-step-title">{/* Describes this element and its attributes within the view. */}<h3>{/* Evaluates the dynamic content for this view. */}{step.title}</h3></div>
              {/* Describes this element and its attributes within the view. */}<div className="how-step-body">{/* Describes this element and its attributes within the view. */}<p>{/* Evaluates the dynamic content for this view. */}{step.copy}</p></div>
            </article>)}
          </div>
        </section>

        {/* Describes this element and its attributes within the view. */}<section className="how-checkout">
          {/* Describes this element and its attributes within the view. */}<div className="how-checkout-heading">{/* Describes this element and its attributes within the view. */}<span className="how-kicker">{/* Describes this element and its attributes within the view. */}<i /> AFTER YOU SELECT SEATS</span>{/* Describes this element and its attributes within the view. */}<h2>Here’s what happens{/* Describes this element and its attributes within the view. */}<br />when you continue.</h2>{/* Describes this element and its attributes within the view. */}<p>Seat selection does not reserve seats by itself. The hold begins when you continue and the booking is created.</p></div>
          {/* Describes this element and its attributes within the view. */}<div className="how-checkout-list">
            {/* Describes this element and its attributes within the view. */}<article>{/* Describes this element and its attributes within the view. */}<span>⏱️ 01 / HOLD</span>{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<h3>Your seats are held for five minutes.</h3>{/* Describes this element and its attributes within the view. */}<p>ReserveIt temporarily marks your chosen seats as locked so another customer cannot book them while you finish checkout.</p></div></article>
            {/* Describes this element and its attributes within the view. */}<article>{/* Describes this element and its attributes within the view. */}<span>💳 02 / PAYMENT</span>{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<h3>Complete payment before the timer ends.</h3>{/* Describes this element and its attributes within the view. */}<p>Pay through the secure payment window. If you close checkout or the hold expires before payment completes, the seats can become available again.</p></div></article>
            {/* Describes this element and its attributes within the view. */}<article>{/* Describes this element and its attributes within the view. */}<span>✅ 03 / CONFIRMATION</span>{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<h3>Check that the booking is confirmed.</h3>{/* Describes this element and its attributes within the view. */}<p>A successful payment updates your booking. You can return to your account to see the booking, showtime, theatre, and seat numbers.</p></div></article>
          </div>
        </section>

        {/* Describes this element and its attributes within the view. */}<section className="how-seat-note">{/* Describes this element and its attributes within the view. */}<span className="how-kicker">{/* Describes this element and its attributes within the view. */}<i /> THE SEAT MAP, EXPLAINED</span>{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<h2>Screen seats.{/* Describes this element and its attributes within the view. */}<br />{/* Describes this element and its attributes within the view. */}<em>Showtime availability.</em></h2>{/* Describes this element and its attributes within the view. */}<p>A theatre partner creates physical seats once for each screen. When a showtime is published, ReserveIt creates a separate availability and price record for every seat at that screening. Booking seat A1 for one showtime does not book A1 for every other showtime.</p></div>{/* Describes this element and its attributes within the view. */}<Link to="/movies">Find a showtime {/* Describes this element and its attributes within the view. */}<span>↗</span></Link></section>

        {/* Describes this element and its attributes within the view. */}<section className="how-setup-section">
          {/* Describes this element and its attributes within the view. */}<div className="how-section-heading">{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<span className="how-kicker">{/* Describes this element and its attributes within the view. */}<i /> HOW A SCREENING GETS LISTED</span>{/* Describes this element and its attributes within the view. */}<h2>Behind every showtime.</h2></div>{/* Describes this element and its attributes within the view. */}<p>There are a few setup steps before a customer can choose seats.</p></div>
          {/* Describes this element and its attributes within the view. */}<div className="how-setup-grid">
            {/* Describes this element and its attributes within the view. */}<article>{/* Describes this element and its attributes within the view. */}<span>🎞️ ADMIN / FILM CATALOGUE</span>{/* Describes this element and its attributes within the view. */}<b>01</b>{/* Describes this element and its attributes within the view. */}<h3>Publish a film and assign it to a theatre.</h3>{/* Describes this element and its attributes within the view. */}<p>The film must be in the catalogue and assigned to the theatre before its partner can schedule it there.</p></article>
            {/* Describes this element and its attributes within the view. */}<article>{/* Describes this element and its attributes within the view. */}<span>🏛️ THEATRE PARTNER / VENUE</span>{/* Describes this element and its attributes within the view. */}<b>02</b>{/* Describes this element and its attributes within the view. */}<h3>Create a theatre, screen, and seat layout.</h3>{/* Describes this element and its attributes within the view. */}<p>Choose a screen name, capacity, seats per row, and screen type. Creating the screen generates its physical seat list.</p></article>
            {/* Describes this element and its attributes within the view. */}<article>{/* Describes this element and its attributes within the view. */}<span>📅 THEATRE PARTNER / SCHEDULE</span>{/* Describes this element and its attributes within the view. */}<b>03</b>{/* Describes this element and its attributes within the view. */}<h3>Publish a future time and ticket price.</h3>{/* Describes this element and its attributes within the view. */}<p>Select the assigned film and screen, then set the start time and base ticket price. This creates the seat map for that showtime.</p></article>
          </div>
        </section>

        {/* Describes this element and its attributes within the view. */}<section className="how-partner-cta">{/* Describes this element and its attributes within the view. */}<div>{/* Describes this element and its attributes within the view. */}<span className="how-kicker">{/* Describes this element and its attributes within the view. */}<i /> FOR CINEMA TEAMS</span>{/* Describes this element and its attributes within the view. */}<h2>Ready to list{/* Describes this element and its attributes within the view. */}<br />your showtimes?</h2>{/* Describes this element and its attributes within the view. */}<p>Apply for a partner account. After approval, set up your theatre, screens, generated seats, and screenings.</p></div>{/* Describes this element and its attributes within the view. */}<Link to="/login?mode=partner">Register as a partner {/* Describes this element and its attributes within the view. */}<span>↗</span></Link></section>
      </main>
      {/* Describes this element and its attributes within the view. */}<footer className="landing-footer">{/* Describes this element and its attributes within the view. */}<Link className="brand" to="/movies">{/* Describes this element and its attributes within the view. */}<BrandLogo /></Link>{/* Describes this element and its attributes within the view. */}<span>LESS QUEUE. MORE PREVIEWS.</span>{/* Describes this element and its attributes within the view. */}<Link to="/login">Sign in ↗</Link></footer>
    </div>
  // Closes the surrounding component expression.
  );
// Closes the surrounding component expression.
}
