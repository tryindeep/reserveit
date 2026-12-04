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
  return <BrowserRouter><Suspense fallback={<div className="route-loading" role="status">Opening your page…</div>}><Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<MoviesPage />} />
    <Route path="/movies" element={<MoviesPage />} />
    <Route path="/how-it-works" element={<HowItWorksPage />} />
    <Route path="/movies/:movieId" element={<MovieDetailPage />} />
    <Route path="/showtimes/:showtimeId/seats" element={<ProtectedRoute><SeatPickerPage /></ProtectedRoute>} />
    <Route path="/bookings/:bookingId" element={<ProtectedRoute><BookingConfirmationPage /></ProtectedRoute>} />
    <Route path="/admin" element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>} />
    <Route path="/partner" element={<ProtectedRoute><ClientDashboardPage /></ProtectedRoute>} />
    <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
  </Routes></Suspense></BrowserRouter>;
}
export default App;
