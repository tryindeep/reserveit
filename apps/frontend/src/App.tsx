import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import { ProtectedRoute } from "./components/ProtectedRoute";
const LoginPage = lazy(() => import("./pages/LoginPage"));
const MoviesPage = lazy(() => import("./pages/MoviesPage"));
const MovieDetailPage = lazy(() => import("./pages/MovieDetailPage"));
const SeatPickerPage = lazy(() => import("./pages/SeatPickerPage"));
const BookingConfirmationPage = lazy(() => import("./pages/BookingConfirmationPage"));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage"));
const ClientDashboardPage = lazy(() => import("./pages/ClientDashboardPage"));
const AccountPage = lazy(() => import("./pages/AccountPage"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
import "./pages.css";
import "./landing-carousel.css";
import "./auth.css";
import "./nav.css";
import "./motion.css";
import "./how.css";
import "./how-design.css";
import "./rhythm.css";
import "./visual-polish.css";
import "./usability.css";
import "./theme.css";
import "./responsive.css";
import "./movie-browser.css";

function App() {
  return /* Describes this element and its attributes within the view. */<BrowserRouter>{/* Describes this element and its attributes within the view. */}<Suspense fallback={/* Describes this element and its attributes within the view. */<div className="route-loading" role="status">Opening your page…</div>}>{/* Describes this element and its attributes within the view. */}<Routes>
    {/* Describes this element and its attributes within the view. */}<Route path="/login" element={/* Describes this element and its attributes within the view. */<LoginPage />} />
    {/* Describes this element and its attributes within the view. */}<Route path="/" element={/* Describes this element and its attributes within the view. */<MoviesPage />} />
    {/* Describes this element and its attributes within the view. */}<Route path="/movies" element={/* Describes this element and its attributes within the view. */<MoviesPage />} />
    {/* Describes this element and its attributes within the view. */}<Route path="/how-it-works" element={/* Describes this element and its attributes within the view. */<HowItWorksPage />} />
    {/* Describes this element and its attributes within the view. */}<Route path="/movies/:movieId" element={/* Describes this element and its attributes within the view. */<MovieDetailPage />} />
    {/* Describes this element and its attributes within the view. */}<Route path="/showtimes/:showtimeId/seats" element={/* Describes this element and its attributes within the view. */<ProtectedRoute>{/* Describes this element and its attributes within the view. */}<SeatPickerPage /></ProtectedRoute>} />
    {/* Describes this element and its attributes within the view. */}<Route path="/bookings/:bookingId" element={/* Describes this element and its attributes within the view. */<ProtectedRoute>{/* Describes this element and its attributes within the view. */}<BookingConfirmationPage /></ProtectedRoute>} />
    {/* Describes this element and its attributes within the view. */}<Route path="/admin" element={/* Describes this element and its attributes within the view. */<ProtectedRoute>{/* Describes this element and its attributes within the view. */}<AdminDashboardPage /></ProtectedRoute>} />
    {/* Describes this element and its attributes within the view. */}<Route path="/partner" element={/* Describes this element and its attributes within the view. */<ProtectedRoute>{/* Describes this element and its attributes within the view. */}<ClientDashboardPage /></ProtectedRoute>} />
    {/* Describes this element and its attributes within the view. */}<Route path="/account" element={/* Describes this element and its attributes within the view. */<ProtectedRoute>{/* Describes this element and its attributes within the view. */}<AccountPage /></ProtectedRoute>} />
  </Routes></Suspense></BrowserRouter>;
}
export default App;
