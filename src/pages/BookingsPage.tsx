import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { EventImage } from "../components/events/EventImage";
import { Button } from "../components/ui/Button";
import { ApiError } from "../services/api";
import { cancelBooking, getMyBookings } from "../services/bookings";
import type { Booking } from "../types/api";
import { formatEventDate, formatMoney } from "../utils/format";

const APP_STARTED_AT = Date.now();

export function BookingsPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loadedToken, setLoadedToken] = useState("");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState<Booking | null>(null);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [currentTime, setCurrentTime] = useState(APP_STARTED_AT);

  async function refresh() {
    if (!token) return;
    setLoadedToken(""); setError("");
    try { setBookings(await getMyBookings(token)); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not load your bookings."); }
    finally { setLoadedToken(token); }
  }

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    getMyBookings(token)
      .then((result) => { if (!cancelled) setBookings(result); })
      .catch((err: unknown) => { if (!cancelled) setError(err instanceof ApiError ? err.message : "Could not load your bookings."); })
      .finally(() => { if (!cancelled) setLoadedToken(token); });
    return () => { cancelled = true; };
  }, [token]);

  useEffect(() => {
    const interval = window.setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const loading = Boolean(token) && loadedToken !== token;

  async function confirmCancel() {
    if (!confirming || !token) return;
    setBusyId(confirming.id); setError(""); setNotice("");
    try {
      await cancelBooking(confirming.id, token);
      setNotice("Booking cancelled. Your plans have been updated.");
      setConfirming(null);
      await refresh();
    } catch (err) { setError(err instanceof ApiError ? err.message : "Cancellation couldn’t be completed."); }
    finally { setBusyId(""); }
  }

  return <div className="page-wrap">
    <header className="page-intro">
      <div><p className="eyebrow">Your good nights, all in one place</p><h1>My <em>bookings.</em></h1><p>Plans change. Your tickets are right here when you need them.</p></div>
      <Link className="button button--secondary" to="/">Find another plan ↗</Link>
    </header>
    {!token && <div className="empty-state"><span className="empty-state__mark">✳</span><h3>Sign in to see your plans</h3><p>Your bookings are private to your account.</p><Link className="button button--primary" to="/login?next=%2Fbookings">Log in ↗</Link></div>}
    {token && notice && <div className="notice-row"><p className="notice" role="status">{notice}</p></div>}
    {token && error && <div className="error-state" role="alert"><h3>We couldn’t load your bookings</h3><p>{error}</p><Button variant="secondary" onClick={() => void refresh()}>Try again</Button></div>}
    {token && loading && <div className="loading-grid"><div className="skeleton" /><div className="skeleton" /></div>}
    {token && !loading && !error && bookings.length === 0 && <div className="empty-state"><span className="empty-state__mark">↗</span><h3>No plans on the calendar yet</h3><p>The next one could be the one you talk about for years.</p><Link className="button button--primary" to="/">Explore events ↗</Link></div>}
    {token && !loading && !error && bookings.length > 0 && <div className="booking-list">
      {bookings.map((booking) => {
        const canCancel = booking.status === "CONFIRMED" && new Date(booking.eventDate).getTime() > currentTime;
        return <article className="booking-card" key={booking.id}>
          <div className="booking-card__image"><EventImage src={booking.imageUrl} alt={booking.eventName} /></div>
          <div className="booking-card__body">
            <h2>{booking.eventName}</h2>
            <div className="booking-card__meta"><span>◷ {formatEventDate(booking.eventDate).full}</span><span>⌖ {booking.venue}</span><span>Booked {formatEventDate(booking.bookedAt).full}</span></div>
            <div className="booking-card__numbers"><span>{booking.tickets} {booking.tickets === 1 ? "ticket" : "tickets"}</span><span>{formatMoney(booking.unitPrice)} each</span><strong>Total {formatMoney(booking.totalPrice)}</strong></div>
          </div>
          <div className="booking-card__actions">
            <span className={`status-pill ${booking.status === "CANCELLED" ? "status-pill--cancelled" : ""}`}>{booking.status}</span>
            {canCancel && <Button type="button" variant="secondary" disabled={busyId === booking.id} onClick={() => setConfirming(booking)}>Cancel booking</Button>}
          </div>
        </article>;
      })}
    </div>}
    {confirming && <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirming(null); }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="cancel-title" aria-describedby="cancel-copy">
        <p className="eyebrow">Before you change your plans</p><h2 id="cancel-title">Cancel these tickets?</h2><p id="cancel-copy">We’ll cancel your {confirming.tickets} {confirming.tickets === 1 ? "ticket" : "tickets"} for <strong>{confirming.eventName}</strong>. The event team will release the seats back into the room.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog__actions"><Button variant="quiet" onClick={() => { setConfirming(null); setError(""); }}>Keep booking</Button><Button variant="danger" disabled={busyId === confirming.id} onClick={() => void confirmCancel()}>{busyId === confirming.id ? "Cancelling…" : "Yes, cancel"}</Button></div>
      </section>
    </div>}
  </div>;
}
