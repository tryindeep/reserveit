// Imports a dependency used by this component.
import { useEffect, useMemo, useState } from "react";
// Imports a dependency used by this component.
import { Link } from "react-router-dom";
// Imports a dependency used by this component.
import { getAllMovies } from "../api/movies";
// Imports a dependency used by this component.
import { BrandLogo } from "../components/BrandLogo";
// Imports a dependency used by this component.
import { SiteHeader } from "../components/SiteHeader";
// Imports a dependency used by this component.
import { getMoviePosterUrl } from "../utils/getMoviePosterUrl";
// Imports a dependency used by this component.
import type { Movie } from "../types/types";

// Declares this component value or its supporting type.
const posterArtwork = [
  // Performs the next step in this component’s behavior.
  "photo-1489599849927-2ee91cede3ba",
  // Performs the next step in this component’s behavior.
  "photo-1517604931442-7e0c8ed2963c",
  // Performs the next step in this component’s behavior.
  "photo-1485846234645-a62644f84728",
  // Performs the next step in this component’s behavior.
  "photo-1485095329183-d0797cdc5676",
// Closes the surrounding component expression.
];
// Declares this component value or its supporting type.
const loadErrorMessage =
  // Performs the next step in this component’s behavior.
  "We couldn’t load the listings. Check your connection and try again.";
// Declares this component value or its supporting type.
const posterFallback = (index: number) =>
  // Performs the next step in this component’s behavior.
  `https://images.unsplash.com/${posterArtwork[index % posterArtwork.length]}?auto=format&fit=crop&w=700&q=82`;
// Declares this component value or its supporting type.
const movieInfo = (movie: Movie) =>
  // Performs the next step in this component’s behavior.
  [
    // Performs the next step in this component’s behavior.
    movie.language || "English",
    // Performs the next step in this component’s behavior.
    new Date(movie.releaseDate).getFullYear(),
    // Performs the next step in this component’s behavior.
    movie.durationMins ? `${movie.durationMins} min` : null,
  // Closes the surrounding component expression.
  ]
    // Performs the next step in this component’s behavior.
    .filter(Boolean)
    // Performs the next step in this component’s behavior.
    .join(" · ");
// Declares this component value or its supporting type.
const languageLabel = (language?: string) => language?.trim() || "English";
// Declares this component value or its supporting type.
const languageKey = (language?: string) => languageLabel(language).toLowerCase();

// Performs the next step in this component’s behavior.
export default function MoviesPage() {
  // Declares this component value or its supporting type.
  const [movies, setMovies] = useState<Movie[]>([]);
  // Declares this component value or its supporting type.
  const [query, setQuery] = useState("");
  // Declares this component value or its supporting type.
  const [language, setLanguage] = useState<string | null>(null);
  // Declares this component value or its supporting type.
  const [recentOnly, setRecentOnly] = useState(false);
  // Declares this component value or its supporting type.
  const [activeIndex, setActiveIndex] = useState(0);
  // Declares this component value or its supporting type.
  const [carouselPaused, setCarouselPaused] = useState(false);
  // Declares this component value or its supporting type.
  const [loading, setLoading] = useState(true);
  // Declares this component value or its supporting type.
  const [error, setError] = useState("");

  // Performs the next step in this component’s behavior.
  useEffect(() => {
    // Performs the next step in this component’s behavior.
    let active = true;
    // Performs the next step in this component’s behavior.
    getAllMovies()
      // Performs the next step in this component’s behavior.
      .then((listings) => {
        // Controls this component’s state or error flow.
        if (active) setMovies(listings);
      // Closes the surrounding component expression.
      })
      // Performs the next step in this component’s behavior.
      .catch(() => {
        // Controls this component’s state or error flow.
        if (active) setError(loadErrorMessage);
      // Closes the surrounding component expression.
      })
      // Performs the next step in this component’s behavior.
      .finally(() => {
        // Controls this component’s state or error flow.
        if (active) setLoading(false);
      // Closes the surrounding component expression.
      });
    // Returns the component output to React.
    return () => {
      // Performs the next step in this component’s behavior.
      active = false;
    // Closes the surrounding component expression.
    };
  // Closes the surrounding component expression.
  }, []);

  // Declares this component value or its supporting type.
  const featuredMovies = useMemo(() => movies.slice(0, 6), [movies]);
  // Declares this component value or its supporting type.
  const activeMovie =
    // Performs the next step in this component’s behavior.
    featuredMovies.length > 0
      // Performs the next step in this component’s behavior.
      ? featuredMovies[activeIndex % featuredMovies.length]
      // Performs the next step in this component’s behavior.
      : undefined;
  // Declares this component value or its supporting type.
  const languages = useMemo(
    // Performs the next step in this component’s behavior.
    () => {
      // Declares this component value or its supporting type.
      const options = new Map<string, string>();
      // Performs the next step in this component’s behavior.
      movies.forEach((movie) => {
        // Declares this component value or its supporting type.
        const label = languageLabel(movie.language);
        // Declares this component value or its supporting type.
        const key = languageKey(label);
        // Controls this component’s state or error flow.
        if (!options.has(key)) options.set(key, label);
      // Closes the surrounding component expression.
      });
      // Returns the component output to React.
      return [...options.entries()]
        // Performs the next step in this component’s behavior.
        .sort(([, first], [, second]) => first.localeCompare(second))
        // Performs the next step in this component’s behavior.
        .map(([key, label]) => ({ key, label }));
    // Closes the surrounding component expression.
    },
    // Performs the next step in this component’s behavior.
    [movies],
  // Closes the surrounding component expression.
  );
  // Declares this component value or its supporting type.
  const filteredMovies = useMemo(() => {
    // Declares this component value or its supporting type.
    const normalizedQuery = query.trim().toLowerCase();
    // Declares this component value or its supporting type.
    const recentCutoff = new Date(new Date().getFullYear() - 3, 0, 1);
    // Returns the component output to React.
    return movies.filter((movie) => {
      // Declares this component value or its supporting type.
      const matchesQuery =
        // Performs the next step in this component’s behavior.
        !normalizedQuery ||
        // Performs the next step in this component’s behavior.
        `${movie.name} ${movie.director} ${movie.language ?? ""}`
          // Performs the next step in this component’s behavior.
          .toLowerCase()
          // Performs the next step in this component’s behavior.
          .includes(normalizedQuery);
      // Declares this component value or its supporting type.
      const matchesLanguage =
        // Performs the next step in this component’s behavior.
        language === null || languageKey(movie.language) === language;
      // Declares this component value or its supporting type.
      const matchesRecent =
        // Performs the next step in this component’s behavior.
        !recentOnly ||
        // Performs the next step in this component’s behavior.
        movie.releaseStatus === "UPCOMING" ||
        // Performs the next step in this component’s behavior.
        new Date(movie.releaseDate) >= recentCutoff;
      // Returns the component output to React.
      return matchesQuery && matchesLanguage && matchesRecent;
    // Closes the surrounding component expression.
    });
  // Closes the surrounding component expression.
  }, [language, movies, query, recentOnly]);

  // Performs the next step in this component’s behavior.
  useEffect(() => {
    // Controls this component’s state or error flow.
    if (
      // Performs the next step in this component’s behavior.
      carouselPaused ||
      // Performs the next step in this component’s behavior.
      featuredMovies.length < 2 ||
      // Performs the next step in this component’s behavior.
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // Closes the surrounding component expression.
    ) {
      // Returns the component output to React.
      return;
    // Closes the surrounding component expression.
    }
    // Declares this component value or its supporting type.
    const timer = window.setInterval(() => {
      // Performs the next step in this component’s behavior.
      setActiveIndex((index) => (index + 1) % featuredMovies.length);
    // Closes the surrounding component expression.
    }, 7000);
    // Returns the component output to React.
    return () => window.clearInterval(timer);
  // Closes the surrounding component expression.
  }, [carouselPaused, featuredMovies.length]);

  // Declares this component value or its supporting type.
  const retryLoading = () => {
    // Performs the next step in this component’s behavior.
    setLoading(true);
    // Performs the next step in this component’s behavior.
    setError("");
    // Performs the next step in this component’s behavior.
    getAllMovies()
      // Performs the next step in this component’s behavior.
      .then(setMovies)
      // Performs the next step in this component’s behavior.
      .catch(() => setError(loadErrorMessage))
      // Performs the next step in this component’s behavior.
      .finally(() => setLoading(false));
  // Closes the surrounding component expression.
  };

  // Declares this component value or its supporting type.
  const showPrevious = () =>
    // Performs the next step in this component’s behavior.
    setActiveIndex(
      // Performs the next step in this component’s behavior.
      (index) => (index - 1 + featuredMovies.length) % featuredMovies.length,
    // Closes the surrounding component expression.
    );
  // Declares this component value or its supporting type.
  const showNext = () =>
    // Performs the next step in this component’s behavior.
    setActiveIndex((index) => (index + 1) % featuredMovies.length);

  // Returns the component output to React.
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
                  // Closes the surrounding component expression.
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
            // Closes the surrounding component expression.
            )}
          </section>
        // Closes the surrounding component expression.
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
              // Closes the surrounding component expression.
              ))}
            </div>
          </div>
          {/* Describes this element and its attributes within the view. */}<div className="film-meta-line" aria-live="polite">
            {/* Describes this element and its attributes within the view. */}<span>TAKE YOUR PICK</span>
            {/* Describes this element and its attributes within the view. */}<span>
              {/* Evaluates the dynamic content for this view. */}{loading
                // Performs the next step in this component’s behavior.
                ? "LOADING FILMS"
                // Performs the next step in this component’s behavior.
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
          // Closes the surrounding component expression.
          ) : loading ? (
            /* Describes this element and its attributes within the view. */<div className="film-loading" role="status">
              {/* Describes this element and its attributes within the view. */}<span /> Setting the scene…
            </div>
          // Closes the surrounding component expression.
          ) : filteredMovies.length ? (
            /* Describes this element and its attributes within the view. */<div className="film-grid">
              {/* Evaluates the dynamic content for this view. */}{filteredMovies.map((movie, index) => {
                // Declares this component value or its supporting type.
                const fallback = posterFallback(index);
                // Returns the component output to React.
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
                // Closes the surrounding component expression.
                );
              // Closes the surrounding component expression.
              })}
            </div>
          // Closes the surrounding component expression.
          ) : (
            /* Describes this element and its attributes within the view. */<div className="landing-empty">
              {/* Describes this element and its attributes within the view. */}<span>NO MATCHES</span>
              {/* Describes this element and its attributes within the view. */}<p>
                {/* Evaluates the dynamic content for this view. */}{movies.length
                  // Performs the next step in this component’s behavior.
                  ? "Try another title or adjust your filters."
                  // Performs the next step in this component’s behavior.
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
              // Closes the surrounding component expression.
              )}
            </div>
          // Closes the surrounding component expression.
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
  // Closes the surrounding component expression.
  );
// Closes the surrounding component expression.
}
