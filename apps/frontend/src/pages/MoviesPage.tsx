import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getAllMovies } from "../api/movies";
import { BrandLogo } from "../components/BrandLogo";
import { SiteHeader } from "../components/SiteHeader";
import { getMoviePosterUrl } from "../utils/getMoviePosterUrl";
import type { Movie } from "../types/types";

const posterArtwork = [
  "photo-1489599849927-2ee91cede3ba",
  "photo-1517604931442-7e0c8ed2963c",
  "photo-1485846234645-a62644f84728",
  "photo-1485095329183-d0797cdc5676",
];
const loadErrorMessage =
  "We couldn’t load the listings. Check your connection and try again.";
const posterFallback = (index: number) =>
  `https://images.unsplash.com/${posterArtwork[index % posterArtwork.length]}?auto=format&fit=crop&w=700&q=82`;
const movieInfo = (movie: Movie) =>
  [
    movie.language || "English",
    new Date(movie.releaseDate).getFullYear(),
    movie.durationMins ? `${movie.durationMins} min` : null,
  ]
    .filter(Boolean)
    .join(" · ");
const languageLabel = (language?: string) => language?.trim() || "English";
const languageKey = (language?: string) => languageLabel(language).toLowerCase();

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<string | null>(null);
  const [recentOnly, setRecentOnly] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAllMovies()
      .then((listings) => {
        if (active) setMovies(listings);
      })
      .catch(() => {
        if (active) setError(loadErrorMessage);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const featuredMovies = useMemo(() => movies.slice(0, 6), [movies]);
  const activeMovie =
    featuredMovies.length > 0
      ? featuredMovies[activeIndex % featuredMovies.length]
      : undefined;
  const languages = useMemo(
    () => {
      const options = new Map<string, string>();
      movies.forEach((movie) => {
        const label = languageLabel(movie.language);
        const key = languageKey(label);
        if (!options.has(key)) options.set(key, label);
      });
      return [...options.entries()]
        .sort(([, first], [, second]) => first.localeCompare(second))
        .map(([key, label]) => ({ key, label }));
    },
    [movies],
  );
  const filteredMovies = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const recentCutoff = new Date(new Date().getFullYear() - 3, 0, 1);
    return movies.filter((movie) => {
      const matchesQuery =
        !normalizedQuery ||
        `${movie.name} ${movie.director} ${movie.language ?? ""}`
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesLanguage =
        language === null || languageKey(movie.language) === language;
      const matchesRecent =
        !recentOnly ||
        movie.releaseStatus === "UPCOMING" ||
        new Date(movie.releaseDate) >= recentCutoff;
      return matchesQuery && matchesLanguage && matchesRecent;
    });
  }, [language, movies, query, recentOnly]);

  useEffect(() => {
    if (
      carouselPaused ||
      featuredMovies.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % featuredMovies.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [carouselPaused, featuredMovies.length]);

  const retryLoading = () => {
    setLoading(true);
    setError("");
    getAllMovies()
      .then(setMovies)
      .catch(() => setError(loadErrorMessage))
      .finally(() => setLoading(false));
  };

  const showPrevious = () =>
    setActiveIndex(
      (index) => (index - 1 + featuredMovies.length) % featuredMovies.length,
    );
  const showNext = () =>
    setActiveIndex((index) => (index + 1) % featuredMovies.length);

  return (
    <div className="app-shell landing-page movie-browser-page">
      <SiteHeader />
      <main>
        {!loading && !error && activeMovie && (
          <section
            className="featured-carousel"
            aria-label="Featured movies"
            aria-roledescription="carousel"
            onMouseEnter={() => setCarouselPaused(true)}
            onMouseLeave={() => setCarouselPaused(false)}
            onFocusCapture={() => setCarouselPaused(true)}
            onBlurCapture={() => setCarouselPaused(false)}
          >
            <div
              key={activeMovie.id}
              className="featured-backdrop"
              style={{
                backgroundImage: `url("${activeMovie.backdropUrl || getMoviePosterUrl(activeMovie) || posterFallback(activeIndex)}")`,
              }}
              aria-hidden="true"
            />
            <div className="featured-content" key={`${activeMovie.id}-copy`}>
              <span className="featured-eyebrow">
                <i /> FEATURED FILM
              </span>
              <h1>{activeMovie.name}</h1>
              <p className="featured-meta">{movieInfo(activeMovie)}</p>
              <p className="featured-description">{activeMovie.description}</p>
              <Link
                className="featured-book-button"
                to={`/movies/${activeMovie.id}`}
              >
                Explore showtimes <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <Link
              className="hero-movie-carousel"
              to={`/movies/${activeMovie.id}`}
              aria-label={`View ${activeMovie.name}`}
              key={`${activeMovie.id}-poster`}
            >
              <span className="hero-movie-card">
                <img
                  src={
                    getMoviePosterUrl(activeMovie) ||
                    posterFallback(activeIndex)
                  }
                  alt={`${activeMovie.name} poster`}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = posterFallback(activeIndex);
                  }}
                />
                <span className="hero-movie-shade" />
                <span className="hero-movie-copy">
                  <span>NOW SHOWING</span>
                  <strong>{activeMovie.name}</strong>
                  <small>{movieInfo(activeMovie)}</small>
                </span>
                <span className="hero-movie-arrow" aria-hidden="true">
                  ↗
                </span>
              </span>
            </Link>
            {featuredMovies.length > 1 && (
              <div className="featured-controls">
                <button
                  className="featured-arrow"
                  type="button"
                  onClick={showPrevious}
                  aria-label="Previous featured movie"
                >
                  <span aria-hidden="true">‹</span>
                </button>
                <div
                  className="featured-dots"
                  role="group"
                  aria-label="Choose a featured movie"
                >
                  {featuredMovies.map((movie, index) => (
                    <button
                      key={movie.id}
                      type="button"
                      className={index === activeIndex ? "active" : ""}
                      aria-label={`Show ${movie.name}`}
                      aria-pressed={index === activeIndex}
                      onClick={() => setActiveIndex(index)}
                    />
                  ))}
                </div>
                <button
                  className="featured-arrow"
                  type="button"
                  onClick={showNext}
                  aria-label="Next featured movie"
                >
                  <span aria-hidden="true">›</span>
                </button>
              </div>
            )}
          </section>
        )}

        <section className="film-section" id="films">
          <div className="film-heading">
            <div>
              <span className="landing-kicker">
                <i /> THE CURRENT BILL
              </span>
              <h1>All movies</h1>
            </div>
            <label className="film-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search movies or directors"
                aria-label="Search movies or directors"
              />
            </label>
          </div>
          <div className="movie-filter-bar" aria-label="Movie filters">
            <button
              className={!recentOnly ? "active" : ""}
              type="button"
              aria-pressed={!recentOnly}
              onClick={() => setRecentOnly(false)}
            >
              All movies
            </button>
            <button
              className={recentOnly ? "active" : ""}
              type="button"
              aria-pressed={recentOnly}
              onClick={() => setRecentOnly(true)}
            >
              Recent releases
            </button>
            <span className="movie-filter-divider" aria-hidden="true" />
            <div
              className="movie-language-filters"
              aria-label="Filter by language"
            >
              <button
                className={language === null ? "active" : ""}
                type="button"
                aria-pressed={language === null}
                onClick={() => setLanguage(null)}
              >
                All languages
              </button>
              {languages.map(({ key, label }) => (
                <button
                  key={key}
                  className={language === key ? "active" : ""}
                  type="button"
                  aria-pressed={language === key}
                  onClick={() => setLanguage(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="film-meta-line" aria-live="polite">
            <span>TAKE YOUR PICK</span>
            <span>
              {loading
                ? "LOADING FILMS"
                : `${filteredMovies.length.toString().padStart(2, "0")} FILMS`}
            </span>
          </div>
          {error ? (
            <div className="landing-error" role="alert">
              <p>{error}</p>
              <button type="button" onClick={retryLoading}>
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="film-loading" role="status">
              <span /> Setting the scene…
            </div>
          ) : filteredMovies.length ? (
            <div className="film-grid">
              {filteredMovies.map((movie, index) => {
                const fallback = posterFallback(index);
                return (
                  <Link
                    className="film-card"
                    to={`/movies/${movie.id}`}
                    key={movie.id}
                  >
                    <div className="film-poster">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={getMoviePosterUrl(movie) || fallback}
                        alt={`${movie.name} poster`}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = fallback;
                        }}
                      />
                      <span className="film-card-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="film-card-action">
                        VIEW FILM <b>↗</b>
                      </span>
                    </div>
                    <div className="film-card-copy">
                      <div>
                        <h3>{movie.name}</h3>
                        <p>{movieInfo(movie)}</p>
                      </div>
                      <span className="film-card-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="landing-empty">
              <span>NO MATCHES</span>
              <p>
                {movies.length
                  ? "Try another title or adjust your filters."
                  : "There are no films listed right now. Check back soon."}
              </p>
              {(query || language !== null || recentOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setLanguage(null);
                    setRecentOnly(false);
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </section>
        <footer className="landing-footer">
          <Link className="brand" to="/movies">
            <BrandLogo />
          </Link>
          <span>LESS QUEUE. MORE PREVIEWS.</span>
          <Link to="/login?mode=partner">Partner or admin? Sign in ↗</Link>
        </footer>
      </main>
    </div>
  );
}
