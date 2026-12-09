// Imports a dependency used by this component.
import { lazy, Suspense } from "react";
// Imports a dependency used by this component.
import { BrowserRouter, Route, Routes } from "react-router-dom";
// Imports a dependency used by this component.
import "./App.css";
// Imports a dependency used by this component.
import { ProtectedRoute } from "./components/ProtectedRoute";
// Declares this component value or its supporting type.
const LoginPage = lazy(() => import("./pages/LoginPage"));
// Declares this component value or its supporting type.
const MoviesPage = lazy(() => import("./pages/MoviesPage"));
// Declares this component value or its supporting type.
const MovieDetailPage = lazy(() => import("./pages/MovieDetailPage"));
// Declares this component value or its supporting type.
const SeatPickerPage = lazy(() => import("./pages/SeatPickerPage"));
// Declares this component value or its supporting type.
const BookingConfirmationPage = lazy(() => import("./pages/BookingConfirmationPage"));
// Declares this component value or its supporting type.
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage"));
// Declares this component value or its supporting type.
const ClientDashboardPage = lazy(() => import("./pages/ClientDashboardPage"));
// Declares this component value or its supporting type.
const AccountPage = lazy(() => import("./pages/AccountPage"));
// Declares this component value or its supporting type.
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
// Imports a dependency used by this component.
import "./pages.css";
// Imports a dependency used by this component.
import "./landing-carousel.css";
// Imports a dependency used by this component.
import "./auth.css";
// Imports a dependency used by this component.
import "./nav.css";
// Imports a dependency used by this component.
import "./motion.css";
// Imports a dependency used by this component.
import "./how.css";
// Imports a dependency used by this component.
import "./how-design.css";
// Imports a dependency used by this component.
import "./rhythm.css";
// Imports a dependency used by this component.
import "./visual-polish.css";
// Imports a dependency used by this component.
import "./usability.css";
// Imports a dependency used by this component.
import "./theme.css";
// Imports a dependency used by this component.
import "./responsive.css";
// Imports a dependency used by this component.
import "./movie-browser.css";

// Declares this component value or its supporting type.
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
// Closes the surrounding component expression.
}
// Performs the next step in this component’s behavior.
export default App;
