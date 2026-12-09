import { useParams, Link } from "react-router-dom";
import type { Movie, Showtime } from "../types/types";
import { useEffect, useState } from "react";
import { getMovieById } from "../api/movies";
import { getShowtimesByMovie } from "../api/showtimes";
import { SiteHeader } from "../components/SiteHeader";

const time = (date: string) => new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(new Date(date));
const day = (date: string) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(new Date(date));

export default function MovieDetailPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const [loaded, setLoaded] = useState<{ movieId: string; attempt: number; movie: Movie | null; showtimes: Showtime[]; error?: string } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!movieId) return;
    let active = true;
    Promise.all([getMovieById(movieId), getShowtimesByMovie(movieId)])
      .then(([nextMovie, nextShowtimes]) => {
        if (active) setLoaded({ movieId, attempt: reloadKey, movie: nextMovie, showtimes: nextShowtimes });
      })
      .catch(() => {
        if (active) setLoaded({ movieId, attempt: reloadKey, movie: null, showtimes: [], error: "We couldn’t load this film right now. Check your connection and try again." });
      });
    return () => { active = false; };
  }, [movieId, reloadKey]);

  const current = loaded && loaded.movieId === movieId && loaded.attempt === reloadKey ? loaded : null;
  const loading = !movieId || current === null;
  const movie = current?.movie ?? null;
  const showtimes = current?.showtimes ?? [];
  const error = current?.error ?? "";
  if (loading) return /* Describes this element and its attributes within the view. */<div className="app-shell detail-page">{/* Describes this element and its attributes within the view. */}<SiteHeader />{/* Describes this element and its attributes within the view. */}<div className="loading">Loading film and showtimes…</div></div>;
  if (error || !movie) return /* Describes this element and its attributes within the view. */<div className="app-shell detail-page">{/* Describes this element and its attributes within the view. */}<SiteHeader />{/* Describes this element and its attributes within the view. */}<main className="page detail-error-page">{/* Describes this element and its attributes within the view. */}<div className="empty">{/* Describes this element and its attributes within the view. */}<b>Film details unavailable</b>{/* Describes this element and its attributes within the view. */}<p>{/* Evaluates the dynamic content for this view. */}{error || "This film could not be found."}</p>{/* Describes this element and its attributes within the view. */}<div className="detail-error-actions">{/* Describes this element and its attributes within the view. */}<button className="btn" type="button" onClick={() => setReloadKey((key) => key + 1)}>Try again</button>{/* Describes this element and its attributes within the view. */}<Link className="btn btn-dark" to="/movies">Back to films</Link></div></div></main></div>;

  const heroStyle = movie.backdropUrl ? { backgroundImage: `linear-gradient(90deg,#111315 15%,rgba(17,19,21,.75) 50%,rgba(17,19,21,.13)), url("${movie.backdropUrl}")` } : undefined;
  const groupedShowtimes = showtimes.reduce<Record<string, Showtime[]>>((groups, showtime) => {
    const theater = showtime.screen?.theater;
    const theaterKey = theater
      ? `${theater.id}:${theater.name}:${theater.city}:${theater.address}`
      : "other-cinema";
    (groups[theaterKey] ??= []).push(showtime);
    return groups;
  }, {});

  return (
    /* Describes this element and its attributes within the view. */<div className="app-shell detail-page">
      {/* Describes this element and its attributes within the view. */}<SiteHeader />
      {/* Describes this element and its attributes within the view. */}<main className="page">
        {/* Describes this element and its attributes within the view. */}<section className="detail-hero" style={heroStyle}>
          {/* Describes this element and its attributes within the view. */}<div>
            {/* Describes this element and its attributes within the view. */}<Link className="eyebrow" to="/movies">← Back to films</Link>
            {/* Describes this element and its attributes within the view. */}<h1 className="title">{/* Evaluates the dynamic content for this view. */}{movie.name}</h1>
            {/* Describes this element and its attributes within the view. */}<div className="facts">
              {/* Describes this element and its attributes within the view. */}<span className="fact">{/* Evaluates the dynamic content for this view. */}{movie.durationMins ? `${movie.durationMins} MIN` : "FEATURE FILM"}</span>
              {/* Evaluates the dynamic content for this view. */}{movie.language && /* Describes this element and its attributes within the view. */<span className="fact">{/* Evaluates the dynamic content for this view. */}{movie.language.toUpperCase()}</span>}
              {/* Evaluates the dynamic content for this view. */}{movie.director && /* Describes this element and its attributes within the view. */<span className="fact">DIRECTED BY {/* Evaluates the dynamic content for this view. */}{movie.director.toUpperCase()}</span>}
              {/* Evaluates the dynamic content for this view. */}{movie.releaseDate && /* Describes this element and its attributes within the view. */<span className="fact">{/* Evaluates the dynamic content for this view. */}{new Date(movie.releaseDate).getFullYear()}</span>}
            </div>
            {/* Describes this element and its attributes within the view. */}<p className="detail-copy">{/* Evaluates the dynamic content for this view. */}{movie.description || "A compelling story made for the big screen. Select a showtime below to plan your perfect cinema evening."}</p>
          </div>
        </section>
        {/* Describes this element and its attributes within the view. */}<section className="showtime-panel">
          {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Next step · choose a screening</span>
          {/* Describes this element and its attributes within the view. */}<h2>When would you like to watch?</h2>
          {/* Describes this element and its attributes within the view. */}<p>All times are shown in your local timezone. Select a screening to choose seats.</p>
          {/* Evaluates the dynamic content for this view. */}{showtimes.length ? (
            /* Describes this element and its attributes within the view. */<div className="theatre-showtimes">
              {/* Evaluates the dynamic content for this view. */}{Object.entries(groupedShowtimes).map(([theaterKey, theaterShowtimes]) => {
                const theater = theaterShowtimes[0].screen?.theater;
                return /* Describes this element and its attributes within the view. */<section className="theatre-showtime-group" key={theaterKey}>
                  {/* Describes this element and its attributes within the view. */}<div className="theatre-showtime-heading">{/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{theater?.name ?? "Other cinema"}</b>{/* Evaluates the dynamic content for this view. */}{theater && /* Describes this element and its attributes within the view. */<span>{/* Evaluates the dynamic content for this view. */}{theater.address}, {/* Evaluates the dynamic content for this view. */}{theater.city}</span>}</div>
                  {/* Describes this element and its attributes within the view. */}<div className="time-grid">
                    {/* Evaluates the dynamic content for this view. */}{theaterShowtimes.map((showtime) => /* Describes this element and its attributes within the view. */<Link className="time" key={showtime.id} to={`/showtimes/${showtime.id}/seats`}>
                      {/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{time(showtime.startTime)}</b>
                      {/* Describes this element and its attributes within the view. */}<span>{/* Evaluates the dynamic content for this view. */}{day(showtime.startTime)} · from ₹{/* Evaluates the dynamic content for this view. */}{showtime.price.toLocaleString("en-IN")}</span>
                      {/* Evaluates the dynamic content for this view. */}{showtime.screen && /* Describes this element and its attributes within the view. */<small>{/* Evaluates the dynamic content for this view. */}{showtime.screen.name}</small>}
                      {/* Describes this element and its attributes within the view. */}<small className="time-action">Choose seats →</small>
                    </Link>)}
                  </div>
                </section>;
              })}
            </div>
          ) : /* Describes this element and its attributes within the view. */<div className="empty">{/* Describes this element and its attributes within the view. */}<b>No upcoming screenings yet</b>{/* Describes this element and its attributes within the view. */}<p>This film doesn’t have any showtimes published. Try another film or check back later.</p>{/* Describes this element and its attributes within the view. */}<Link className="btn btn-dark" to="/movies">Browse other films</Link></div>}
        </section>
      </main>
    </div>
  );
}
