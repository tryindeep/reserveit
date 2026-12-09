import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { apiClient } from "../api/client";
import { SiteHeader } from "../components/SiteHeader";
import { useAuthStore } from "../store/authStore";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { ApiResponse } from "../types/types";
type Theater = {
  id: string;
  name: string;
  city: string;
  address: string;
  screens: { id: string; name: string; totalSeats: number; screenType: string }[];
};
type Movie = { id: string; name: string };
type ClientProfile = { id: string; businessName: string; status: "PENDING" | "APPROVED" | "REJECTED"; user: { id: string; name: string; email: string; phone?: string | null } };
const localDateTimeMin = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};
export default function ClientDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [theaters, setTheaters] = useState<Theater[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [theaterMovieData, setTheaterMovieData] = useState<{ theaterId: string; movies: Movie[] } | null>(null);
  const [screenForm, setScreenForm] = useState({
    theaterId: "",
    name: "Screen 1",
    totalSeats: "80",
    seatsPerRow: "10",
    screenType: "STANDARD",
  });
  const [form, setForm] = useState({
    name: "",
    city: "",
    address: "",
    description: "",
    totalScreens: "1",
  });
  const [showtimeForm, setShowtimeForm] = useState({
    theaterId: "",
    screenId: "",
    movieId: "",
    startTime: "",
    price: "250",
  });
  const load = useCallback(() =>
    Promise.all([
      apiClient.get<ApiResponse<ClientProfile>>("/clients/me"),
      apiClient.get<ApiResponse<Theater[]>>("/clients/me/theaters"),
    ])
      .then(([p, t]) => {
        setProfile(p.data.data);
        setTheaters(t.data.data);
        setScreenForm((current) => ({ ...current, theaterId: current.theaterId || t.data.data[0]?.id || "" }));
        setShowtimeForm((current) => ({
          ...current,
          theaterId: current.theaterId || t.data.data[0]?.id || "",
          screenId: current.screenId || t.data.data[0]?.screens[0]?.id || "",
        }));
      })
      .catch((requestError: unknown) => setFeedback({ text: getErrorMessage(requestError, "Could not load partner details"), type: "error" })),
  []);
  useEffect(() => {
    if (user?.role === "CLIENT") load();
  }, [user?.role, load]);
  useEffect(() => {
    if (!showtimeForm.theaterId) return;
    let active = true;
    apiClient.get<ApiResponse<Movie[]>>(`/theaters/${showtimeForm.theaterId}/movies`)
      .then((response) => {
        const movies = response.data.data;
        if (!active) return;
        setTheaterMovieData({ theaterId: showtimeForm.theaterId, movies });
        setShowtimeForm((current) => ({ ...current, movieId: movies.some((movie) => movie.id === current.movieId) ? current.movieId : movies[0]?.id || "" }));
      })
      .catch((requestError: unknown) => { if (active) setFeedback({ text: getErrorMessage(requestError, "Could not load theatre movies."), type: "error" }); });
    return () => { active = false; };
  }, [showtimeForm.theaterId]);
  if (!user) return /* Describes this element and its attributes within the view. */<Navigate to="/login" replace />;
  if (user.role !== "CLIENT") return /* Describes this element and its attributes within the view. */<Navigate to="/movies" replace />;
  const theaterMovies = theaterMovieData?.theaterId === showtimeForm.theaterId ? theaterMovieData.movies : [];
  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await apiClient.post("/theaters", {
        ...form,
        totalScreens: Number(form.totalScreens),
        amenities: [],
      });
      setFeedback({ text: "Theatre created. Next, set up a screen and generate its seats below.", type: "success" });
      setForm({
        name: "",
        city: "",
        address: "",
        description: "",
        totalScreens: "1",
      });
      load();
    } catch (err: unknown) {
      setFeedback({ text: getErrorMessage(err, "Could not create theatre. Your partner account may still be awaiting approval."), type: "error" });
    }
  };
  const createScreen = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const totalSeats = Number(screenForm.totalSeats);
    const seatsPerRow = Number(screenForm.seatsPerRow);
    const rows = Math.ceil(totalSeats / seatsPerRow);
    try {
      const screen = await apiClient.post(
        `/theaters/${screenForm.theaterId}/screens`,
        { name: screenForm.name, totalSeats, screenType: screenForm.screenType },
      );
      await apiClient.post(`/screens/${screen.data.data.id}/seats/generate`, {
        rows,
        seatsPerRow,
        seatType: "STANDARD",
      });
      setFeedback({ text: `${screenForm.name} is ready with ${totalSeats} seats.`, type: "success" });
      setScreenForm((current) => ({ ...current, name: `Screen ${theaters.reduce((count, theater) => count + theater.screens.length, 0) + 2}` }));
      load();
    } catch (err: unknown) {
      setFeedback({ text: getErrorMessage(err, "Could not create the screen."), type: "error" });
    }
  };
  const createShowtime = async (event: React.FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    try {
      await apiClient.post("/showtimes", {
        movieId: showtimeForm.movieId,
        screenId: showtimeForm.screenId,
        startTime: new Date(showtimeForm.startTime).toISOString(),
        price: Number(showtimeForm.price),
      });
      setFeedback({ text: "Showtime published. Customers can now choose seats for this screening.", type: "success" });
      setShowtimeForm((current) => ({ ...current, startTime: "" }));
    } catch (err: unknown) {
      setFeedback({ text: getErrorMessage(err, "Could not publish the showtime."), type: "error" });
    }
  };
  const selectedTheater = theaters.find((theater) => theater.id === showtimeForm.theaterId);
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
            ? "Your account is approved. Create venues, screens, and showtimes."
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
                theaters.map((t) => (
                  /* Describes this element and its attributes within the view. */<article key={t.id}>
                    {/* Describes this element and its attributes within the view. */}<div>
                      {/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{t.name}</b>
                      {/* Describes this element and its attributes within the view. */}<span>
                        {/* Evaluates the dynamic content for this view. */}{t.address}, {/* Evaluates the dynamic content for this view. */}{t.city} · {/* Evaluates the dynamic content for this view. */}{t.screens.length} screens
                      </span>
                    </div>
                  </article>
                ))
              ) : (
                /* Describes this element and its attributes within the view. */<p className="muted">Your venue list is empty.</p>
              )}
            </div>
            {/* Describes this element and its attributes within the view. */}<div className="screen-capacity-list">
              {/* Evaluates the dynamic content for this view. */}{theaters.flatMap((theater) =>
                theater.screens.map((screen) => (
                  /* Describes this element and its attributes within the view. */<span key={screen.id}>{/* Evaluates the dynamic content for this view. */}{screen.name}: {/* Describes this element and its attributes within the view. */}<b>{/* Evaluates the dynamic content for this view. */}{screen.totalSeats}</b> seats</span>
                )),
              )}
            </div>
          </section>
          {/* Describes this element and its attributes within the view. */}<section className="dashboard-card">
            {/* Describes this element and its attributes within the view. */}<span className="eyebrow">Venue setup</span>
            {/* Describes this element and its attributes within the view. */}<h2>Add a theatre</h2>
            {/* Describes this element and its attributes within the view. */}<form className="admin-form" onSubmit={create}>
              {/* Evaluates the dynamic content for this view. */}{Object.entries({
                name: "Theatre name",
                city: "City",
                address: "Address",
                description: "Description",
                totalScreens: "Number of screens",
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
  );
}
