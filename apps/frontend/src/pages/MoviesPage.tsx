import { useEffect, useMemo, useState } from "react";
import type { Movie } from "../types/types";
import { Link } from "react-router-dom";
import { getAllMovies } from "../api/movies";
import { SiteHeader } from "../components/SiteHeader";
import { getMoviePosterUrl } from "../utils/getMoviePosterUrl";

const artwork = [
  "photo-1489599849927-2ee91cede3ba",
  "photo-1517604931442-7e0c8ed2963c",
  "photo-1485846234645-a62644f84728",
  "photo-1485095329183-d0797cdc5676",
];
const info = (movie: Movie) =>
  [movie.durationMins ? `${movie.durationMins} min` : "Feature film", movie.language || "Now showing"]
    .join(" · ");
const loadErrorMessage = "We couldn’t load the listings. Check your connection and try again.";

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    getAllMovies()
      .then((listings) => { if (active) setMovies(listings); })
      .catch(() => { if (active) setError(loadErrorMessage); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const retryLoading = () => {
    setLoading(true);
    setError("");
    getAllMovies()
      .then(setMovies)
      .catch(() => setError(loadErrorMessage))
      .finally(() => setLoading(false));
  };
  const filteredMovies = useMemo(() => movies.filter((movie) =>
    `${movie.name} ${movie.director} ${movie.language ?? ""}`.toLowerCase().includes(query.toLowerCase().trim()),
  ), [movies, query]);
  return (
    <div className="app-shell landing-page">
      <SiteHeader />
      <main>
        <section className="film-section" id="films">
          <div className="film-heading">
            <div><span className="landing-kicker"><i /> THE CURRENT BILL</span><h1>On the big screen<span>.</span></h1></div>
            <label className="film-search"><span>⌕</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a film or director" aria-label="Search films" /></label>
          </div>
          <div className="film-meta-line"><span>TAKE YOUR PICK</span><span>{loading ? "LOADING FILMS" : `${filteredMovies.length.toString().padStart(2, "0")} FILMS`}</span></div>
          {error ? <div className="landing-error" role="alert"><p>{error}</p><button type="button" onClick={retryLoading}>Try again</button></div> : loading ? <div className="film-loading" role="status"><span /> Setting the scene…</div> : filteredMovies.length ? (
            <div className="film-grid">
              {filteredMovies.map((movie, index) => <Link className="film-card" to={`/movies/${movie.id}`} key={movie.id}>
                <div className="film-poster"><img loading="lazy" decoding="async" src={getMoviePosterUrl(movie) || `https://images.unsplash.com/${artwork[index % artwork.length]}?auto=format&fit=crop&w=700&q=82`} alt={`${movie.name} poster`} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = `https://images.unsplash.com/${artwork[index % artwork.length]}?auto=format&fit=crop&w=700&q=82`; }} /><span className="film-card-number">{String(index + 1).padStart(2, "0")}</span><span className="film-card-action">SEE TIMES <b>↗</b></span></div>
                <div className="film-card-copy"><div><h3>{movie.name}</h3><p>{info(movie)}</p></div><span className="film-card-arrow">↗</span></div>
              </Link>)}
            </div>
          ) : <div className="landing-empty"><span>NO MATCHES</span><p>{movies.length ? "Try another title or clear your search." : "There are no films listed right now. Check back soon."}</p>{query && <button onClick={() => setQuery("")}>Clear search</button>}</div>}
        </section>

        <section className="night-plan" id="how-it-works"><div className="night-plan-head"><span className="landing-kicker"><i /> YOUR EVENING, IN THREE MOVES</span><p>Good plans<br />start here.</p></div><div className="night-steps"><article><i className="night-step-icon" aria-hidden="true">🎬</i><span>01</span><h3>Pick the story</h3><p>Browse what’s playing and find the film that fits your mood.</p></article><article><i className="night-step-icon" aria-hidden="true">💺</i><span>02</span><h3>Claim your seats</h3><p>See the live seat map, choose your view, and check the total upfront.</p></article><article><i className="night-step-icon" aria-hidden="true">🍿</i><span>03</span><h3>Settle in</h3><p>Pay securely, keep your booking handy, and enjoy the show.</p></article></div></section>
        <footer className="landing-footer"><Link className="brand" to="/movies"><span className="brand-mark"><img src="/reserveit-mark.svg" alt="" /></span>reserveit</Link><span>LESS QUEUE. MORE PREVIEWS.</span><Link to="/login">Partner or admin? Sign in ↗</Link></footer>
      </main>
    </div>
  );
}
