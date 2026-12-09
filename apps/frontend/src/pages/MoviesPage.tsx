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
    /* Describes this element and its attributes within the view. */<div className="app-shell landing-page movie-browser-page">
      {/* Describes this element and its attributes within the view. */}<SiteHeader />
      {/* Describes this element and its attributes within the view. */}<main>
        {/* Evaluates the dynamic content for this view. */}{!loading && !error && activeMovie && (
          /* Describes this element and its attributes within the view. */<section
            className="featured-carousel"
            aria-label="Featured movies"
            aria-roledescription="carousel"
            onMouseEnter={() => setCarouselPaused(true)}
            onMouseLeave={() => setCarouselPaused(false)}
            onFocusCapture={() => setCarouselPaused(true)}
            onBlurCapture={() => setCarouselPaused(false)}
          >
            {/* Describes this element and its attributes within the view. */}<div
              key={activeMovie.id}
              className="featured-backdrop"
              style={{
                backgroundImage: `url("${activeMovie.backdropUrl || getMoviePosterUrl(activeMovie) || posterFallback(activeIndex)}")`,
              }}
              aria-hidden="true"
            />
            {/* Describes this element and its attributes within the view. */}<div className="featured-content" key={`${activeMovie.id}-copy`}>
              {/* Describes this element and its attributes within the view. */}<span className="featured-eyebrow">
                {/* Describes this element and its attributes within the view. */}<i /> FEATURED FILM
              </span>
              {/* Describes this element and its attributes within the view. */}<h1>{/* Evaluates the dynamic content for this view. */}{activeMovie.name}</h1>
              {/* Describes this element and its attributes within the view. */}<p className="featured-meta">{/* Evaluates the dynamic content for this view. */}{movieInfo(activeMovie)}</p>
              {/* Describes this element and its attributes within the view. */}<p className="featured-description">{/* Evaluates the dynamic content for this view. */}{activeMovie.description}</p>
              {/* Describes this element and its attributes within the view. */}<Link
                className="featured-book-button"
                to={`/movies/${activeMovie.id}`}
              >
                {/* Identifies the text rendered in this view. */}Explore showtimes {/* Describes this element and its attributes within the view. */}<span aria-hidden="true">↗</span>
              </Link>
            </div>
            {/* Describes this element and its attributes within the view. */}<Link
              className="hero-movie-carousel"
              to={`/movies/${activeMovie.id}`}
              aria-label={`View ${activeMovie.name}`}
              key={`${activeMovie.id}-poster`}
            >
              {/* Describes this element and its attributes within the view. */}<span className="hero-movie-card">
                {/* Describes this element and its attributes within the view. */}<img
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
                {/* Describes this element and its attributes within the view. */}<span className="hero-movie-shade" />
                {/* Describes this element and its attributes within the view. */}<span className="hero-movie-copy">
                  {/* Describes this element and its attributes within the view. */}<span>NOW SHOWING</span>
                  {/* Describes this element and its attributes within the view. */}<strong>{/* Evaluates the dynamic content for this view. */}{activeMovie.name}</strong>
                  {/* Describes this element and its attributes within the view. */}<small>{/* Evaluates the dynamic content for this view. */}{movieInfo(activeMovie)}</small>
                </span>
                {/* Describes this element and its attributes within the view. */}<span className="hero-movie-arrow" aria-hidden="true">
                  {/* Identifies the text rendered in this view. */}↗
                </span>
              </span>
            </Link>
            {/* Evaluates the dynamic content for this view. */}{featuredMovies.length > 1 && (
              /* Describes this element and its attributes within the view. */<div className="featured-controls">
                {/* Describes this element and its attributes within the view. */}<button
                  className="featured-arrow"
                  type="button"
                  onClick={showPrevious}
                  aria-label="Previous featured movie"
                >
                  {/* Describes this element and its attributes within the view. */}<span aria-hidden="true">‹</span>
                </button>
                {/* Describes this element and its attributes within the view. */}<div
                  className="featured-dots"
                  role="group"
                  aria-label="Choose a featured movie"
                >
                  {/* Evaluates the dynamic content for this view. */}{featuredMovies.map((movie, index) => (
                    /* Describes this element and its attributes within the view. */<button
                      key={movie.id}
                      type="button"
                      className={index === activeIndex ? "active" : ""}
                      aria-label={`Show ${movie.name}`}
                      aria-pressed={index === activeIndex}
                      onClick={() => setActiveIndex(index)}
                    />
                  ))}
                </div>
                {/* Describes this element and its attributes within the view. */}<button
                  className="featured-arrow"
                  type="button"
                  onClick={showNext}
                  aria-label="Next featured movie"
                >
                  {/* Describes this element and its attributes within the view. */}<span aria-hidden="true">›</span>
                </button>
              </div>
            )}
          </section>
        )}

        {/* Describes this element and its attributes within the view. */}<section className="film-section" id="films">
          {/* Describes this element and its attributes within the view. */}<div className="film-heading">
            {/* Describes this element and its attributes within the view. */}<div>
              {/* Describes this element and its attributes within the view. */}<span className="landing-kicker">
                {/* Describes this element and its attributes within the view. */}<i /> THE CURRENT BILL
              </span>
              {/* Describes this element and its attributes within the view. */}<h1>All movies</h1>
            </div>
            {/* Describes this element and its attributes within the view. */}<label className="film-search">
              {/* Describes this element and its attributes within the view. */}<span aria-hidden="true">⌕</span>
              {/* Describes this element and its attributes within the view. */}<input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search movies or directors"
                aria-label="Search movies or directors"
              />
            </label>
          </div>
          {/* Describes this element and its attributes within the view. */}<div className="movie-filter-bar" aria-label="Movie filters">
            {/* Describes this element and its attributes within the view. */}<button
              className={!recentOnly ? "active" : ""}
              type="button"
              aria-pressed={!recentOnly}
              onClick={() => setRecentOnly(false)}
            >
              {/* Identifies the text rendered in this view. */}All movies
            </button>
            {/* Describes this element and its attributes within the view. */}<button
              className={recentOnly ? "active" : ""}
              type="button"
              aria-pressed={recentOnly}
              onClick={() => setRecentOnly(true)}
            >
              {/* Identifies the text rendered in this view. */}Recent releases
            </button>
            {/* Describes this element and its attributes within the view. */}<span className="movie-filter-divider" aria-hidden="true" />
            {/* Describes this element and its attributes within the view. */}<div
              className="movie-language-filters"
              aria-label="Filter by language"
            >
              {/* Describes this element and its attributes within the view. */}<button
                className={language === null ? "active" : ""}
                type="button"
                aria-pressed={language === null}
                onClick={() => setLanguage(null)}
              >
                {/* Identifies the text rendered in this view. */}All languages
              </button>
              {/* Evaluates the dynamic content for this view. */}{languages.map(({ key, label }) => (
                /* Describes this element and its attributes within the view. */<button
                  key={key}
                  className={language === key ? "active" : ""}
                  type="button"
                  aria-pressed={language === key}
                  onClick={() => setLanguage(key)}
                >
                  {/* Evaluates the dynamic content for this view. */}{label}
                </button>
              ))}
            </div>
          </div>
          {/* Describes this element and its attributes within the view. */}<div className="film-meta-line" aria-live="polite">
            {/* Describes this element and its attributes within the view. */}<span>TAKE YOUR PICK</span>
            {/* Describes this element and its attributes within the view. */}<span>
              {/* Evaluates the dynamic content for this view. */}{loading
                ? "LOADING FILMS"
                : `${filteredMovies.length.toString().padStart(2, "0")} FILMS`}
            </span>
          </div>
          {/* Evaluates the dynamic content for this view. */}{error ? (
            /* Describes this element and its attributes within the view. */<div className="landing-error" role="alert">
              {/* Describes this element and its attributes within the view. */}<p>{/* Evaluates the dynamic content for this view. */}{error}</p>
              {/* Describes this element and its attributes within the view. */}<button type="button" onClick={retryLoading}>
                {/* Identifies the text rendered in this view. */}Try again
              </button>
            </div>
          ) : loading ? (
            /* Describes this element and its attributes within the view. */<div className="film-loading" role="status">
              {/* Describes this element and its attributes within the view. */}<span /> Setting the scene…
            </div>
          ) : filteredMovies.length ? (
            /* Describes this element and its attributes within the view. */<div className="film-grid">
              {/* Evaluates the dynamic content for this view. */}{filteredMovies.map((movie, index) => {
                const fallback = posterFallback(index);
                return (
                  /* Describes this element and its attributes within the view. */<Link
                    className="film-card"
                    to={`/movies/${movie.id}`}
                    key={movie.id}
                  >
                    {/* Describes this element and its attributes within the view. */}<div className="film-poster">
                      {/* Describes this element and its attributes within the view. */}<img
                        loading="lazy"
                        decoding="async"
                        src={getMoviePosterUrl(movie) || fallback}
                        alt={`${movie.name} poster`}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = fallback;
                        }}
                      />
                      {/* Describes this element and its attributes within the view. */}<span className="film-card-number">
                        {/* Evaluates the dynamic content for this view. */}{String(index + 1).padStart(2, "0")}
                      </span>
                      {/* Describes this element and its attributes within the view. */}<span className="film-card-action">
                        {/* Identifies the text rendered in this view. */}VIEW FILM {/* Describes this element and its attributes within the view. */}<b>↗</b>
                      </span>
                    </div>
                    {/* Describes this element and its attributes within the view. */}<div className="film-card-copy">
                      {/* Describes this element and its attributes within the view. */}<div>
                        {/* Describes this element and its attributes within the view. */}<h3>{/* Evaluates the dynamic content for this view. */}{movie.name}</h3>
                        {/* Describes this element and its attributes within the view. */}<p>{/* Evaluates the dynamic content for this view. */}{movieInfo(movie)}</p>
                      </div>
                      {/* Describes this element and its attributes within the view. */}<span className="film-card-arrow" aria-hidden="true">
                        {/* Identifies the text rendered in this view. */}↗
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            /* Describes this element and its attributes within the view. */<div className="landing-empty">
              {/* Describes this element and its attributes within the view. */}<span>NO MATCHES</span>
              {/* Describes this element and its attributes within the view. */}<p>
                {/* Evaluates the dynamic content for this view. */}{movies.length
                  ? "Try another title or adjust your filters."
                  : "There are no films listed right now. Check back soon."}
              </p>
              {/* Evaluates the dynamic content for this view. */}{(query || language !== null || recentOnly) && (
                /* Describes this element and its attributes within the view. */<button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setLanguage(null);
                    setRecentOnly(false);
                  }}
                >
                  {/* Identifies the text rendered in this view. */}Clear filters
                </button>
              )}
            </div>
          )}
        </section>
        {/* Describes this element and its attributes within the view. */}<footer className="landing-footer">
          {/* Describes this element and its attributes within the view. */}<Link className="brand" to="/movies">
            {/* Describes this element and its attributes within the view. */}<BrandLogo />
          </Link>
          {/* Describes this element and its attributes within the view. */}<span>LESS QUEUE. MORE PREVIEWS.</span>
          {/* Describes this element and its attributes within the view. */}<Link to="/login?mode=partner">Partner or admin? Sign in ↗</Link>
        </footer>
      </main>
    </div>
  );
}
