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
  if (loading) return <div className="app-shell detail-page"><SiteHeader /><div className="loading">Loading film and showtimes…</div></div>;
  if (error || !movie) return <div className="app-shell detail-page"><SiteHeader /><main className="page detail-error-page"><div className="empty"><b>Film details unavailable</b><p>{error || "This film could not be found."}</p><div className="detail-error-actions"><button className="btn" type="button" onClick={() => setReloadKey((key) => key + 1)}>Try again</button><Link className="btn btn-dark" to="/movies">Back to films</Link></div></div></main></div>;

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
    <div className="app-shell detail-page">
      <SiteHeader />
      <main className="page">
        <section className="detail-hero" style={heroStyle}>
          <div>
            <Link className="eyebrow" to="/movies">← Back to films</Link>
            <h1 className="title">{movie.name}</h1>
            <div className="facts">
              <span className="fact">{movie.durationMins ? `${movie.durationMins} MIN` : "FEATURE FILM"}</span>
              {movie.language && <span className="fact">{movie.language.toUpperCase()}</span>}
              {movie.director && <span className="fact">DIRECTED BY {movie.director.toUpperCase()}</span>}
              {movie.releaseDate && <span className="fact">{new Date(movie.releaseDate).getFullYear()}</span>}
            </div>
            <p className="detail-copy">{movie.description || "A compelling story made for the big screen. Select a showtime below to plan your perfect cinema evening."}</p>
          </div>
        </section>
        <section className="showtime-panel">
          <span className="eyebrow">Next step · choose a screening</span>
          <h2>When would you like to watch?</h2>
          <p>All times are shown in your local timezone. Select a screening to choose seats.</p>
          {showtimes.length ? (
            <div className="theatre-showtimes">
              {Object.entries(groupedShowtimes).map(([theaterKey, theaterShowtimes]) => {
                const theater = theaterShowtimes[0].screen?.theater;
                return <section className="theatre-showtime-group" key={theaterKey}>
                  <div className="theatre-showtime-heading"><b>{theater?.name ?? "Other cinema"}</b>{theater && <span>{theater.address}, {theater.city}</span>}</div>
                  <div className="time-grid">
                    {theaterShowtimes.map((showtime) => <Link className="time" key={showtime.id} to={`/showtimes/${showtime.id}/seats`}>
                      <b>{time(showtime.startTime)}</b>
                      <span>{day(showtime.startTime)} · from ₹{showtime.price.toLocaleString("en-IN")}</span>
                      {showtime.screen && <small>{showtime.screen.name}</small>}
                      <small className="time-action">Choose seats →</small>
                    </Link>)}
                  </div>
                </section>;
              })}
            </div>
          ) : <div className="empty"><b>No upcoming screenings yet</b><p>This film doesn’t have any showtimes published. Try another film or check back later.</p><Link className="btn btn-dark" to="/movies">Browse other films</Link></div>}
        </section>
      </main>
    </div>
  );
}
