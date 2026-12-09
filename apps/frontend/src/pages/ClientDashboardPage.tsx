// Imports a dependency used by this component.
import { useCallback, useEffect, useState } from "react";
// Imports a dependency used by this component.
import { Navigate } from "react-router-dom";
// Imports a dependency used by this component.
import { apiClient } from "../api/client";
// Imports a dependency used by this component.
import { SiteHeader } from "../components/SiteHeader";
// Imports a dependency used by this component.
import { useAuthStore } from "../store/authStore";
// Imports a dependency used by this component.
import { getErrorMessage } from "../utils/getErrorMessage";
// Imports a dependency used by this component.
import type { ApiResponse } from "../types/types";
// Declares this component value or its supporting type.
type Theater = {
  // Performs the next step in this component’s behavior.
  id: string;
  // Performs the next step in this component’s behavior.
  name: string;
  // Performs the next step in this component’s behavior.
  city: string;
  // Performs the next step in this component’s behavior.
  address: string;
  // Performs the next step in this component’s behavior.
  screens: { id: string; name: string; totalSeats: number; screenType: string }[];
// Closes the surrounding component expression.
};
// Declares this component value or its supporting type.
type Movie = { id: string; name: string };
// Declares this component value or its supporting type.
type ClientProfile = { id: string; businessName: string; status: "PENDING" | "APPROVED" | "REJECTED"; user: { id: string; name: string; email: string; phone?: string | null } };
// Declares this component value or its supporting type.
const localDateTimeMin = () => {
  // Declares this component value or its supporting type.
  const now = new Date();
  // Performs the next step in this component’s behavior.
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  // Returns the component output to React.
  return now.toISOString().slice(0, 16);
// Closes the surrounding component expression.
};
// Performs the next step in this component’s behavior.
export default function ClientDashboardPage() {
  // Declares this component value or its supporting type.
  const user = useAuthStore((s) => s.user);
  // Declares this component value or its supporting type.
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  // Declares this component value or its supporting type.
  const [theaters, setTheaters] = useState<Theater[]>([]);
  // Declares this component value or its supporting type.
  const [feedback, setFeedback] = useState<{ text: string; type: "success" | "error" } | null>(null);
  // Declares this component value or its supporting type.
  const [theaterMovieData, setTheaterMovieData] = useState<{ theaterId: string; movies: Movie[] } | null>(null);
  // Declares this component value or its supporting type.
  const [screenForm, setScreenForm] = useState({
    // Performs the next step in this component’s behavior.
    theaterId: "",
    // Performs the next step in this component’s behavior.
    name: "Screen 1",
    // Performs the next step in this component’s behavior.
    totalSeats: "80",
    // Performs the next step in this component’s behavior.
    seatsPerRow: "10",
    // Performs the next step in this component’s behavior.
    screenType: "STANDARD",
  // Closes the surrounding component expression.
  });
  // Declares this component value or its supporting type.
  const [form, setForm] = useState({
    // Performs the next step in this component’s behavior.
    name: "",
    // Performs the next step in this component’s behavior.
    city: "",
    // Performs the next step in this component’s behavior.
    address: "",
    // Performs the next step in this component’s behavior.
    description: "",
    // Performs the next step in this component’s behavior.
    totalScreens: "1",
  // Closes the surrounding component expression.
  });
  // Declares this component value or its supporting type.
  const [showtimeForm, setShowtimeForm] = useState({
    // Performs the next step in this component’s behavior.
    theaterId: "",
    // Performs the next step in this component’s behavior.
    screenId: "",
    // Performs the next step in this component’s behavior.
    movieId: "",
    // Performs the next step in this component’s behavior.
    startTime: "",
    // Performs the next step in this component’s behavior.
    price: "250",
  // Closes the surrounding component expression.
  });
  // Declares this component value or its supporting type.
  const load = useCallback(() =>
    // Performs the next step in this component’s behavior.
    Promise.all([
      // Performs the next step in this component’s behavior.
      apiClient.get<ApiResponse<ClientProfile>>("/clients/me"),
      // Performs the next step in this component’s behavior.
      apiClient.get<ApiResponse<Theater[]>>("/clients/me/theaters"),
    // Closes the surrounding component expression.
    ])
      // Performs the next step in this component’s behavior.
      .then(([p, t]) => {
        // Performs the next step in this component’s behavior.
        setProfile(p.data.data);
        // Performs the next step in this component’s behavior.
        setTheaters(t.data.data);
        // Performs the next step in this component’s behavior.
        setScreenForm((current) => ({ ...current, theaterId: current.theaterId || t.data.data[0]?.id || "" }));
        // Performs the next step in this component’s behavior.
        setShowtimeForm((current) => ({
          // Performs the next step in this component’s behavior.
          ...current,
          // Performs the next step in this component’s behavior.
          theaterId: current.theaterId || t.data.data[0]?.id || "",
          // Performs the next step in this component’s behavior.
          screenId: current.screenId || t.data.data[0]?.screens[0]?.id || "",
        // Closes the surrounding component expression.
        }));
      // Closes the surrounding component expression.
      })
      // Performs the next step in this component’s behavior.
      .catch((requestError: unknown) => setFeedback({ text: getErrorMessage(requestError, "Could not load partner details"), type: "error" })),
  // Performs the next step in this component’s behavior.
  []);
  // Performs the next step in this component’s behavior.
  useEffect(() => {
    // Controls this component’s state or error flow.
    if (user?.role === "CLIENT") load();
  // Closes the surrounding component expression.
  }, [user?.role, load]);
  // Performs the next step in this component’s behavior.
  useEffect(() => {
    // Controls this component’s state or error flow.
    if (!showtimeForm.theaterId) return;
    // Performs the next step in this component’s behavior.
    let active = true;
    // Performs the next step in this component’s behavior.
    apiClient.get<ApiResponse<Movie[]>>(`/theaters/${showtimeForm.theaterId}/movies`)
      // Performs the next step in this component’s behavior.
      .then((response) => {
        // Declares this component value or its supporting type.
        const movies = response.data.data;
        // Controls this component’s state or error flow.
        if (!active) return;
        // Performs the next step in this component’s behavior.
        setTheaterMovieData({ theaterId: showtimeForm.theaterId, movies });
        // Performs the next step in this component’s behavior.
        setShowtimeForm((current) => ({ ...current, movieId: movies.some((movie) => movie.id === current.movieId) ? current.movieId : movies[0]?.id || "" }));
      // Closes the surrounding component expression.
      })
      // Performs the next step in this component’s behavior.
      .catch((requestError: unknown) => { if (active) setFeedback({ text: getErrorMessage(requestError, "Could not load theatre movies."), type: "error" }); });
    // Returns the component output to React.
    return () => { active = false; };
  // Closes the surrounding component expression.
  }, [showtimeForm.theaterId]);
  if (!user) return /* Describes this element and its attributes within the view. */<Navigate to="/login" replace />;
  if (user.role !== "CLIENT") return /* Describes this element and its attributes within the view. */<Navigate to="/movies" replace />;
  // Declares this component value or its supporting type.
  const theaterMovies = theaterMovieData?.theaterId === showtimeForm.theaterId ? theaterMovieData.movies : [];
  // Declares this component value or its supporting type.
  const create = async (e: React.FormEvent) => {
    // Performs the next step in this component’s behavior.
    e.preventDefault();
    // Performs the next step in this component’s behavior.
    setFeedback(null);
    // Controls this component’s state or error flow.
    try {
      // Performs the next step in this component’s behavior.
      await apiClient.post("/theaters", {
        // Performs the next step in this component’s behavior.
        ...form,
        // Performs the next step in this component’s behavior.
        totalScreens: Number(form.totalScreens),
        // Performs the next step in this component’s behavior.
        amenities: [],
      // Closes the surrounding component expression.
      });
      // Performs the next step in this component’s behavior.
      setFeedback({ text: "Theatre created. Next, set up a screen and generate its seats below.", type: "success" });
      // Performs the next step in this component’s behavior.
      setForm({
        // Performs the next step in this component’s behavior.
        name: "",
        // Performs the next step in this component’s behavior.
        city: "",
        // Performs the next step in this component’s behavior.
        address: "",
        // Performs the next step in this component’s behavior.
        description: "",
        // Performs the next step in this component’s behavior.
        totalScreens: "1",
      // Closes the surrounding component expression.
      });
      // Performs the next step in this component’s behavior.
      load();
    // Closes the surrounding component expression.
    } catch (err: unknown) {
      // Performs the next step in this component’s behavior.
      setFeedback({ text: getErrorMessage(err, "Could not create theatre. Your partner account may still be awaiting approval."), type: "error" });
    // Closes the surrounding component expression.
    }
  // Closes the surrounding component expression.
  };
  // Declares this component value or its supporting type.
  const createScreen = async (e: React.FormEvent) => {
    // Performs the next step in this component’s behavior.
    e.preventDefault();
    // Performs the next step in this component’s behavior.
    setFeedback(null);
    // Declares this component value or its supporting type.
    const totalSeats = Number(screenForm.totalSeats);
    // Declares this component value or its supporting type.
    const seatsPerRow = Number(screenForm.seatsPerRow);
    // Declares this component value or its supporting type.
    const rows = Math.ceil(totalSeats / seatsPerRow);
    // Controls this component’s state or error flow.
    try {
      // Declares this component value or its supporting type.
      const screen = await apiClient.post(
        // Performs the next step in this component’s behavior.
        `/theaters/${screenForm.theaterId}/screens`,
        // Performs the next step in this component’s behavior.
        { name: screenForm.name, totalSeats, screenType: screenForm.screenType },
      // Closes the surrounding component expression.
      );
      // Performs the next step in this component’s behavior.
      await apiClient.post(`/screens/${screen.data.data.id}/seats/generate`, {
        // Performs the next step in this component’s behavior.
        rows,
        // Performs the next step in this component’s behavior.
        seatsPerRow,
        // Performs the next step in this component’s behavior.
        seatType: "STANDARD",
      // Closes the surrounding component expression.
      });
      // Performs the next step in this component’s behavior.
      setFeedback({ text: `${screenForm.name} is ready with ${totalSeats} seats.`, type: "success" });
      // Performs the next step in this component’s behavior.
      setScreenForm((current) => ({ ...current, name: `Screen ${theaters.reduce((count, theater) => count + theater.screens.length, 0) + 2}` }));
      // Performs the next step in this component’s behavior.
      load();
    // Closes the surrounding component expression.
    } catch (err: unknown) {
      // Performs the next step in this component’s behavior.
      setFeedback({ text: getErrorMessage(err, "Could not create the screen."), type: "error" });
    // Closes the surrounding component expression.
    }
  // Closes the surrounding component expression.
  };
  // Declares this component value or its supporting type.
  const createShowtime = async (event: React.FormEvent) => {
    // Performs the next step in this component’s behavior.
    event.preventDefault();
    // Performs the next step in this component’s behavior.
    setFeedback(null);
    // Controls this component’s state or error flow.
    try {
      // Performs the next step in this component’s behavior.
      await apiClient.post("/showtimes", {
        // Performs the next step in this component’s behavior.
        movieId: showtimeForm.movieId,
        // Performs the next step in this component’s behavior.
        screenId: showtimeForm.screenId,
        // Performs the next step in this component’s behavior.
        startTime: new Date(showtimeForm.startTime).toISOString(),
        // Performs the next step in this component’s behavior.
        price: Number(showtimeForm.price),
      // Closes the surrounding component expression.
      });
      // Performs the next step in this component’s behavior.
      setFeedback({ text: "Showtime published. Customers can now choose seats for this screening.", type: "success" });
      // Performs the next step in this component’s behavior.
      setShowtimeForm((current) => ({ ...current, startTime: "" }));
    // Closes the surrounding component expression.
    } catch (err: unknown) {
      // Performs the next step in this component’s behavior.
      setFeedback({ text: getErrorMessage(err, "Could not publish the showtime."), type: "error" });
    // Closes the surrounding component expression.
    }
  // Closes the surrounding component expression.
  };
  // Declares this component value or its supporting type.
  const selectedTheater = theaters.find((theater) => theater.id === showtimeForm.theaterId);
  // Returns the component output to React.
  return (
    /* Describes this element and its attributes within the view. */<div className="app-shell partner-page">
      {/* Describes this element and its attributes within the view. */}<SiteHeader />
      {/* Describes this element and its attributes within the view. */}<main className="page partner-main">
        {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Theatre partner</span>
        {/* Describes this element and its attributes within the view. */}<h1 className="title">
          {/* Evaluates the dynamic content for this view. */}{profile?.businessName || "Your cinema workspace"}
        </h1>
        {/* Describes this element and its attributes within the view. */}<p className="subtitle">
          {/* Evaluates the dynamic content for this view. */}{profile?.status === "APPROVED"
            // Performs the next step in this component’s behavior.
            ? "Your account is approved. Create venues, screens, and showtimes."
            // Performs the next step in this component’s behavior.
            : "Your partner application is being reviewed. You’ll be able to manage venues once approved."}
        </p>
        {/* Evaluates the dynamic content for this view. */}{feedback && /* Describes this element and its attributes within the view. */<p className={`dashboard-feedback ${feedback.type}`} role={feedback.type === "error" ? "alert" : "status"}>{/* Evaluates the dynamic content for this view. */}{feedback.text}</p>}
        {/* Describes this element and its attributes within the view. */}<div className="dashboard-grid">
          {/* Describes this element and its attributes within the view. */}<section className="dashboard-card">
            {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Your venues</span>
            {/* Describes this element and its attributes within the view. */}<h2>
              {/* Evaluates the dynamic content for this view. */}{theaters.length} theatre{/* Evaluates the dynamic content for this view. */}{theaters.length === 1 ? "" : "s"}
            </h2>
            {/* Describes this element and its attributes within the view. */}<div className="admin-list">
              {/* Evaluates the dynamic content for this view. */}{theaters.length ? (
                // Performs the next step in this component’s behavior.
                theaters.map((t) => (
                  /* Describes this element and its attributes within the view. */<article key={t.id}>
                    {/* Describes this element and its attributes within the view. */}<div>
                      {/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{t.name}</b>
                      {/* Describes this element and its attributes within the view. */}<span>
                        {/* Evaluates the dynamic content for this view. */}{t.address}, {/* Evaluates the dynamic content for this view. */}{t.city} · {/* Evaluates the dynamic content for this view. */}{t.screens.length} screens
                      </span>
                    </div>
                  </article>
                // Closes the surrounding component expression.
                ))
              // Closes the surrounding component expression.
              ) : (
                /* Describes this element and its attributes within the view. */<p className="muted">Your venue list is empty.</p>
              // Closes the surrounding component expression.
              )}
            </div>
            {/* Describes this element and its attributes within the view. */}<div className="screen-capacity-list">
              {/* Evaluates the dynamic content for this view. */}{theaters.flatMap((theater) =>
                // Performs the next step in this component’s behavior.
                theater.screens.map((screen) => (
                  /* Describes this element and its attributes within the view. */<span key={screen.id}>{/* Evaluates the dynamic content for this view. */}{screen.name}: {/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{screen.totalSeats}</b> seats</span>
                // Closes the surrounding component expression.
                )),
              // Closes the surrounding component expression.
              )}
            </div>
          </section>
          {/* Describes this element and its attributes within the view. */}<section className="dashboard-card">
            {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Venue setup</span>
            {/* Describes this element and its attributes within the view. */}<h2>Add a theatre</h2>
            {/* Describes this element and its attributes within the view. */}<form className="admin-form" onSubmit={create}>
              {/* Evaluates the dynamic content for this view. */}{Object.entries({
                // Performs the next step in this component’s behavior.
                name: "Theatre name",
                // Performs the next step in this component’s behavior.
                city: "City",
                // Performs the next step in this component’s behavior.
                address: "Address",
                // Performs the next step in this component’s behavior.
                description: "Description",
                // Performs the next step in this component’s behavior.
                totalScreens: "Number of screens",
              // Closes the surrounding component expression.
              }).map(([key, label]) => (
                /* Describes this element and its attributes within the view. */<label key={key}>
                  {/* Evaluates the dynamic content for this view. */}{label}
                  {/* Describes this element and its attributes within the view. */}<input
                    required={key !== "description"}
                    type={key === "totalScreens" ? "number" : "text"}
                    min={key === "totalScreens" ? 1 : undefined}
                    value={form[key as keyof typeof form]}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.value })
                    }
                  />
                </label>
              // Closes the surrounding component expression.
              ))}
              {/* Describes this element and its attributes within the view. */}<button className="btn" disabled={profile?.status !== "APPROVED"}>
                {/* Identifies the text rendered in this view. */}Create theatre
              </button>
            </form>
          </section>
        </div>
        {/* Describes this element and its attributes within the view. */}<section className="dashboard-card screen-setup-card">
          {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Screen setup</span>
          {/* Describes this element and its attributes within the view. */}<h2>Set capacity for each screen</h2>
          {/* Describes this element and its attributes within the view. */}<p className="muted">Choose the exact number of bookable seats and how many are in each row.</p>
          {/* Describes this element and its attributes within the view. */}<form className="admin-form screen-form" onSubmit={createScreen}>
            {/* Describes this element and its attributes within the view. */}<label>
              {/* Identifies the text rendered in this view. */}Theatre
              {/* Describes this element and its attributes within the view. */}<select
                required
                value={screenForm.theaterId}
                onChange={(e) => setScreenForm({ ...screenForm, theaterId: e.target.value })}
              >
                {/* Evaluates the dynamic content for this view. */}{theaters.length ? theaters.map((theater) => /* Describes this element and its attributes within the view. */<option key={theater.id} value={theater.id}>{/* Evaluates the dynamic content for this view. */}{theater.name}</option>) : /* Describes this element and its attributes within the view. */<option value="">Create a theatre first</option>}
              </select>
            </label>
            {/* Describes this element and its attributes within the view. */}<label>
              {/* Identifies the text rendered in this view. */}Screen name
              {/* Describes this element and its attributes within the view. */}<input required value={screenForm.name} onChange={(e) => setScreenForm({ ...screenForm, name: e.target.value })} />
            </label>
            {/* Describes this element and its attributes within the view. */}<label>
              {/* Identifies the text rendered in this view. */}Total seats
              {/* Describes this element and its attributes within the view. */}<input required type="number" min="1" max="1000" value={screenForm.totalSeats} onChange={(e) => setScreenForm({ ...screenForm, totalSeats: e.target.value })} />
            </label>
            {/* Describes this element and its attributes within the view. */}<label>
              {/* Identifies the text rendered in this view. */}Seats per row
              {/* Describes this element and its attributes within the view. */}<input required type="number" min="1" max="50" value={screenForm.seatsPerRow} onChange={(e) => setScreenForm({ ...screenForm, seatsPerRow: e.target.value })} />
            </label>
            {/* Describes this element and its attributes within the view. */}<label>
              {/* Identifies the text rendered in this view. */}Screen type
              {/* Describes this element and its attributes within the view. */}<select value={screenForm.screenType} onChange={(e) => setScreenForm({ ...screenForm, screenType: e.target.value })}>
                {/* Describes this element and its attributes within the view. */}<option value="STANDARD">Standard</option>
                {/* Describes this element and its attributes within the view. */}<option value="IMAX">IMAX</option>
                {/* Describes this element and its attributes within the view. */}<option value="FOUR_DX">4DX</option>
                {/* Describes this element and its attributes within the view. */}<option value="GOLD_CLASS">Gold Class</option>
                {/* Describes this element and its attributes within the view. */}<option value="RECLINER">Recliner</option>
              </select>
            </label>
            {/* Describes this element and its attributes within the view. */}<p className="screen-layout-note">Layout: {/* Evaluates the dynamic content for this view. */}{Math.ceil(Number(screenForm.totalSeats || 0) / Number(screenForm.seatsPerRow || 1))} rows, up to {/* Evaluates the dynamic content for this view. */}{screenForm.seatsPerRow || 0} seats per row.</p>
            {/* Describes this element and its attributes within the view. */}<button className="btn" disabled={!theaters.length || profile?.status !== "APPROVED"}>Create screen &amp; seats</button>
          </form>
        </section>
        {/* Describes this element and its attributes within the view. */}<section className="dashboard-card screen-setup-card">
          {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Showtime setup</span>
          {/* Describes this element and its attributes within the view. */}<h2>Set a time and ticket price</h2>
          {/* Describes this element and its attributes within the view. */}<p className="muted">Movies must first be assigned by an administrator. Each new showtime creates its bookable seat map automatically.</p>
          {/* Describes this element and its attributes within the view. */}<form className="admin-form screen-form" onSubmit={createShowtime}>
            {/* Describes this element and its attributes within the view. */}<label>
              {/* Identifies the text rendered in this view. */}Theatre
              {/* Describes this element and its attributes within the view. */}<select value={showtimeForm.theaterId} onChange={(e) => setShowtimeForm({ ...showtimeForm, theaterId: e.target.value, screenId: theaters.find((theater) => theater.id === e.target.value)?.screens[0]?.id || "" })}>
                {/* Evaluates the dynamic content for this view. */}{theaters.length ? theaters.map((theater) => /* Describes this element and its attributes within the view. */<option key={theater.id} value={theater.id}>{/* Evaluates the dynamic content for this view. */}{theater.name}</option>) : /* Describes this element and its attributes within the view. */<option value="">Create a theatre first</option>}
              </select>
            </label>
            {/* Describes this element and its attributes within the view. */}<label>
              {/* Identifies the text rendered in this view. */}Screen
              {/* Describes this element and its attributes within the view. */}<select value={showtimeForm.screenId} onChange={(e) => setShowtimeForm({ ...showtimeForm, screenId: e.target.value })}>
                {/* Evaluates the dynamic content for this view. */}{selectedTheater?.screens.length ? selectedTheater.screens.map((screen) => /* Describes this element and its attributes within the view. */<option key={screen.id} value={screen.id}>{/* Evaluates the dynamic content for this view. */}{screen.name}</option>) : /* Describes this element and its attributes within the view. */<option value="">Create a screen first</option>}
              </select>
            </label>
            {/* Describes this element and its attributes within the view. */}<label>
              {/* Identifies the text rendered in this view. */}Assigned movie
              {/* Describes this element and its attributes within the view. */}<select value={showtimeForm.movieId} onChange={(e) => setShowtimeForm({ ...showtimeForm, movieId: e.target.value })}>
                {/* Evaluates the dynamic content for this view. */}{theaterMovies.length ? theaterMovies.map((movie) => /* Describes this element and its attributes within the view. */<option key={movie.id} value={movie.id}>{/* Evaluates the dynamic content for this view. */}{movie.name}</option>) : /* Describes this element and its attributes within the view. */<option value="">No movies assigned yet</option>}
              </select>
            </label>
            {/* Describes this element and its attributes within the view. */}<label>
              {/* Identifies the text rendered in this view. */}Starts at
              {/* Describes this element and its attributes within the view. */}<input required type="datetime-local" min={localDateTimeMin()} value={showtimeForm.startTime} onChange={(e) => setShowtimeForm({ ...showtimeForm, startTime: e.target.value })} />
            </label>
            {/* Describes this element and its attributes within the view. */}<label>
              {/* Identifies the text rendered in this view. */}Base price (₹)
              {/* Describes this element and its attributes within the view. */}<input required type="number" min="1" value={showtimeForm.price} onChange={(e) => setShowtimeForm({ ...showtimeForm, price: e.target.value })} />
            </label>
            {/* Describes this element and its attributes within the view. */}<button className="btn" disabled={!showtimeForm.screenId || !showtimeForm.movieId || profile?.status !== "APPROVED"}>Publish showtime</button>
          </form>
        </section>
      </main>
    </div>
  // Closes the surrounding component expression.
  );
// Closes the surrounding component expression.
}
