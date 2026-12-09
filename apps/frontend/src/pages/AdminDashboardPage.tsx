import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { apiClient } from "../api/client";
import { SiteHeader } from "../components/SiteHeader";
import { useAuthStore } from "../store/authStore";
import type { ApiResponse, Movie } from "../types/types";
import { getErrorMessage } from "../utils/getErrorMessage";
type Client = {
  id: string;
  businessName: string;
  user: { name: string; email: string; phone?: string };
  createdAt: string;
};
type Theater = { id: string; name: string; city: string };
const initial = {
  name: "",
  description: "",
  casts: "",
  director: "",
  trailerUrl: "",
  posterUrl: "",
  backdropUrl: "",
  language: "English",
  releaseDate: "",
  durationMins: "",
};
export default function AdminDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [theaters, setTheaters] = useState<Theater[]>([]);
  const [assignment, setAssignment] = useState({ theaterId: "", movieId: "" });
  const [form, setForm] = useState(initial);
  const [feedback, setFeedback] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const load = () =>
    Promise.all([
      apiClient.get<ApiResponse<Movie[]>>("/movies"),
      apiClient.get<ApiResponse<Client[]>>("/clients/pending"),
      apiClient.get<ApiResponse<{ theaters: Theater[] }>>("/theaters"),
    ])
      .then(([m, c, t]) => {
        setMovies(m.data.data);
        setClients(c.data.data);
        const venues = t.data.data.theaters;
        setTheaters(venues);
        setAssignment((current) => ({
          theaterId: current.theaterId || venues[0]?.id || "",
          movieId: current.movieId || m.data.data[0]?.id || "",
        }));
      })
      .catch((e) =>
        setFeedback({ text: getErrorMessage(e, "Could not load dashboard data"), type: "error" }),
      );
  useEffect(() => {
    if (user?.role === "SYSTEM_ADMIN") load();
  }, [user?.role]);
  if (!user) return /* Describes this element and its attributes within the view. */<Navigate to="/login" replace />;
  if (user.role !== "SYSTEM_ADMIN") return /* Describes this element and its attributes within the view. */<Navigate to="/movies" replace />;
  const createMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiClient.post("/movies", {
        ...form,
        posterUrl: form.posterUrl || undefined,
        backdropUrl: form.backdropUrl || undefined,
        casts: form.casts
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        durationMins: form.durationMins ? Number(form.durationMins) : undefined,
        releaseDate: new Date(form.releaseDate).toISOString(),
      });
      setForm(initial);
      setFeedback({ text: "Movie published.", type: "success" });
      load();
    } catch (err: unknown) {
      setFeedback({ text: getErrorMessage(err, "Could not publish movie"), type: "error" });
    }
  };
  const decide = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      await apiClient.patch(
        `/clients/${id}/status`,
        status === "APPROVED"
          ? { status }
          : { status, rejectionReason: "Please contact support for details." },
      );
      setFeedback({ text: `Partner ${status.toLowerCase()}.`, type: "success" });
      load();
    } catch (err: unknown) {
      setFeedback({ text: getErrorMessage(err, "Could not update partner"), type: "error" });
    }
  };
  const assignMovie = async (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    try {
      await apiClient.post(`/theaters/${assignment.theaterId}/movies/${assignment.movieId}`);
      const theater = theaters.find((item) => item.id === assignment.theaterId);
      const movie = movies.find((item) => item.id === assignment.movieId);
      setFeedback({ text: `${movie?.name ?? "Movie"} is now assigned to ${theater?.name ?? "the theatre"}.`, type: "success" });
    } catch (err: unknown) {
      setFeedback({ text: getErrorMessage(err, "Could not assign the movie to this theatre."), type: "error" });
    }
  };
  return (
    /* Describes this element and its attributes within the view. */<div className="app-shell admin-page">
      {/* Describes this element and its attributes within the view. */}<SiteHeader />
      {/* Describes this element and its attributes within the view. */}<main className="page admin-main">
        {/* Describes this element and its attributes within the view. */}<span className="eyebrow">System administration</span>
        {/* Describes this element and its attributes within the view. */}<h1 className="title">Control room</h1>
        {/* Describes this element and its attributes within the view. */}<p className="subtitle">
          {/* Identifies the text rendered in this view. */}Manage the film catalogue and review cinema partner applications.
        </p>
        {/* Evaluates the dynamic content for this view. */}{feedback && /* Describes this element and its attributes within the view. */<p className={`dashboard-feedback ${feedback.type}`} role={feedback.type === "error" ? "alert" : "status"}>{/* Evaluates the dynamic content for this view. */}{feedback.text}</p>}
        {/* Describes this element and its attributes within the view. */}<div className="dashboard-grid">
          {/* Describes this element and its attributes within the view. */}<section className="dashboard-card">
            {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Add to catalogue</span>
            {/* Describes this element and its attributes within the view. */}<h2>Publish a movie</h2>
            {/* Describes this element and its attributes within the view. */}<form className="admin-form" onSubmit={createMovie}>
              {/* Evaluates the dynamic content for this view. */}{Object.entries({
                name: "Title",
                director: "Director",
                casts: "Cast (comma separated)",
                language: "Language",
                trailerUrl: "Trailer URL",
                posterUrl: "Poster image URL",
                backdropUrl: "Backdrop image URL",
                releaseDate: "Release date",
                durationMins: "Duration (minutes)",
              }).map(([key, label]) => (
                /* Describes this element and its attributes within the view. */<label key={key}>
                  {/* Evaluates the dynamic content for this view. */}{label}
                  {/* Describes this element and its attributes within the view. */}<input
                    required={[
                      "name",
                      "director",
                      "casts",
                      "trailerUrl",
                      "releaseDate",
                    ].includes(key)}
                    type={
                      key === "releaseDate"
                        ? "date"
                        : key === "durationMins"
                          ? "number"
                          : key.toLowerCase().includes("url")
                            ? "url"
                          : "text"
                    }
                    min={key === "durationMins" ? 1 : undefined}
                    value={form[key as keyof typeof form]}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
              {/* Describes this element and its attributes within the view. */}<label className="full">
                {/* Identifies the text rendered in this view. */}Synopsis
                {/* Describes this element and its attributes within the view. */}<textarea
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </label>
              {/* Describes this element and its attributes within the view. */}<button className="btn">Publish movie</button>
            </form>
          </section>
          {/* Describes this element and its attributes within the view. */}<section className="dashboard-card">
            {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Partner review</span>
            {/* Describes this element and its attributes within the view. */}<h2>
              {/* Identifies the text rendered in this view. */}Pending cinemas {/* Describes this element and its attributes within the view. */}<small>{/* Evaluates the dynamic content for this view. */}{clients.length}</small>
            </h2>
            {/* Describes this element and its attributes within the view. */}<div className="admin-list">
              {/* Evaluates the dynamic content for this view. */}{clients.length ? (
                clients.map((c) => (
                  /* Describes this element and its attributes within the view. */<article key={c.id}>
                    {/* Describes this element and its attributes within the view. */}<div>
                      {/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{c.businessName}</b>
                      {/* Describes this element and its attributes within the view. */}<span>
                        {/* Evaluates the dynamic content for this view. */}{c.user.name} · {/* Evaluates the dynamic content for this view. */}{c.user.email}
                      </span>
                    </div>
                    {/* Describes this element and its attributes within the view. */}<div className="actions">
                      {/* Describes this element and its attributes within the view. */}<button
                        className="btn"
                        onClick={() => decide(c.id, "APPROVED")}
                      >
                        {/* Identifies the text rendered in this view. */}Approve
                      </button>
                      {/* Describes this element and its attributes within the view. */}<button
                        className="icon-button"
                        onClick={() => decide(c.id, "REJECTED")}
                      >
                        {/* Identifies the text rendered in this view. */}Decline
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                /* Describes this element and its attributes within the view. */<p className="muted">No approvals waiting.</p>
              )}
            </div>
            {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Catalogue</span>
            {/* Describes this element and its attributes within the view. */}<div className="admin-list compact">
              {/* Evaluates the dynamic content for this view. */}{movies.slice(0, 6).map((m) => (
                /* Describes this element and its attributes within the view. */<article key={m.id}>
                  {/* Describes this element and its attributes within the view. */}<div>
                    {/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{m.name}</b>
                    {/* Describes this element and its attributes within the view. */}<span>
                      {/* Evaluates the dynamic content for this view. */}{m.director} · {/* Evaluates the dynamic content for this view. */}{m.language || "English"}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
          {/* Describes this element and its attributes within the view. */}<section className="dashboard-card">
            {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Theatre programming</span>
            {/* Describes this element and its attributes within the view. */}<h2>Assign a movie</h2>
            {/* Describes this element and its attributes within the view. */}<p className="muted">Choose the theatre where a published film can be scheduled.</p>
            {/* Describes this element and its attributes within the view. */}<form className="admin-form" onSubmit={assignMovie}>
              {/* Describes this element and its attributes within the view. */}<label>
                {/* Identifies the text rendered in this view. */}Theatre
                {/* Describes this element and its attributes within the view. */}<select required value={assignment.theaterId} onChange={(e) => setAssignment({ ...assignment, theaterId: e.target.value })}>
                  {/* Evaluates the dynamic content for this view. */}{theaters.length ? theaters.map((theater) => /* Describes this element and its attributes within the view. */<option key={theater.id} value={theater.id}>{/* Evaluates the dynamic content for this view. */}{theater.name} · {/* Evaluates the dynamic content for this view. */}{theater.city}</option>) : /* Describes this element and its attributes within the view. */<option value="">No theatres yet</option>}
                </select>
              </label>
              {/* Describes this element and its attributes within the view. */}<label>
                {/* Identifies the text rendered in this view. */}Movie
                {/* Describes this element and its attributes within the view. */}<select required value={assignment.movieId} onChange={(e) => setAssignment({ ...assignment, movieId: e.target.value })}>
                  {/* Evaluates the dynamic content for this view. */}{movies.length ? movies.map((movie) => /* Describes this element and its attributes within the view. */<option key={movie.id} value={movie.id}>{/* Evaluates the dynamic content for this view. */}{movie.name}</option>) : /* Describes this element and its attributes within the view. */<option value="">No published movies yet</option>}
                </select>
              </label>
              {/* Describes this element and its attributes within the view. */}<button className="btn" disabled={!assignment.theaterId || !assignment.movieId}>Assign movie</button>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
