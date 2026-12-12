import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SiteLayout } from "./components/layout/SiteLayout";
import { AdminPage } from "./pages/AdminPage";
import { BookingsPage } from "./pages/BookingsPage";
import { DiscoverPage } from "./pages/DiscoverPage";
import { EventDetailPage } from "./pages/EventDetailPage";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import "./App.css";

function NotFoundPage() {
  return <div className="page-wrap"><div className="empty-state"><span className="empty-state__mark">↗</span><h3>Looks like this plan moved</h3><p>That page isn’t on the calendar. Let’s find something else.</p><Link className="button button--primary" to="/">Back to discovery</Link></div></div>;
}

export default function App() {
  return <AuthProvider><BrowserRouter><Routes><Route element={<SiteLayout />}>
    <Route index element={<DiscoverPage />} />
    <Route path="events/:id" element={<EventDetailPage />} />
    <Route path="login" element={<LoginPage />} />
    <Route path="register" element={<RegisterPage />} />
    <Route path="bookings" element={<BookingsPage />} />
    <Route path="admin" element={<AdminPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Route></Routes></BrowserRouter></AuthProvider>;
}
