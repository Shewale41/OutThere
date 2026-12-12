import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiError } from "../services/api";
import { bookTickets, listEvents } from "../services/events";
import type { EventItem } from "../types/api";
import { formatEventDate, formatMoney } from "../utils/format";
import { useAuth } from "../context/AuthContext";
import { EventImage } from "../components/events/EventImage";
import { Button } from "../components/ui/Button";

const APP_STARTED_AT = Date.now();

export function EventDetailPage() {
  const { id = "" } = useParams();
  const { user, token } = useAuth();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loadedId, setLoadedId] = useState("");
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [booking, setBooking] = useState(false);
  const [notice, setNotice] = useState("");
  const [currentTime, setCurrentTime] = useState(APP_STARTED_AT);

  async function refresh() {
    setLoadedId(""); setError("");
    try {
      const events = await listEvents();
      setEvent(events.find((item) => item.id === id) ?? null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load this event.");
    } finally { setLoadedId(id); }
  }

  useEffect(() => {
    let cancelled = false;
    listEvents()
      .then((events) => { if (!cancelled) { setError(""); setEvent(events.find((item) => item.id === id) ?? null); } })
      .catch((err: unknown) => { if (!cancelled) setError(err instanceof ApiError ? err.message : "Could not load this event."); })
      .finally(() => { if (!cancelled) setLoadedId(id); });
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    const interval = window.setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const date = useMemo(() => event ? formatEventDate(event.eventDate) : null, [event]);
  const loading = loadedId !== id;
  const hasStarted = event ? new Date(event.eventDate).getTime() <= currentTime : false;
  const total = event ? Number(event.ticketPrice) * quantity : 0;

  async function makeBooking() {
    if (!event || !token) return;
    setBooking(true); setNotice(""); setError("");
    try {
      await bookTickets(event.id, quantity, token);
      setNotice("You’re on the list. Booking confirmed!");
      await refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Booking couldn’t be completed.");
    } finally { setBooking(false); }
  }

  if (loading) return <div className="page-wrap"><div className="page-intro"><div><p className="eyebrow">One moment</p><h1>Finding the details...</h1></div></div><div className="skeleton" style={{ marginBottom: 50 }} /></div>;
  if (error && !event) return <div className="page-wrap"><div className="error-state" role="alert"><h3>We couldn’t find that event</h3><p>{error}</p><Link className="button button--secondary" to="/">Back to discovery</Link></div></div>;
  if (!event || !date) return <div className="page-wrap"><div className="empty-state"><span className="empty-state__mark">✳</span><h3>This one’s moved on</h3><p>It may have sold out or the event is no longer available.</p><Link className="button button--primary" to="/">Explore what’s next</Link></div></div>;

  return <div className="page-wrap">
    <div className="detail-layout">
      <div>
        <div className="detail-image"><EventImage src={event.imageUrl} alt={event.name} /></div>
        <div className="detail-copy">
          <span className="detail-category">{event.category}</span>
          <h1>{event.name}</h1>
          <div className="detail-facts">
            <span>◷ {date.full}</span><span>⌖ {event.venue}</span><span>◉ {event.availableSeats} of {event.totalSeats} spots left</span>
          </div>
          <p className="detail-description">A good reason to get out, gather your people, and make a night of it. Tickets are limited by the room, so save your spot while it’s here.</p>
        </div>
      </div>
      <aside className="booking-box">
        <p className="eyebrow">Your night out starts here</p>
        <h2>Make it a plan.</h2>
        <p className="booking-box__hint">Pick your seats. We’ll handle the rest.</p>
        <div className="booking-box__price">{formatMoney(event.ticketPrice)} <small>/ ticket</small></div>
        <div className="field"><label htmlFor="ticket-quantity">Tickets</label><input id="ticket-quantity" className="input" type="number" min="1" max={Math.max(1, event.availableSeats)} value={quantity} onChange={(input) => setQuantity(Math.max(1, Math.min(event.availableSeats || 1, Number(input.target.value) || 1)))} /></div>
        <div className="booking-box__total"><span>Your total</span><strong>{formatMoney(total)}</strong></div>
        {notice && <p className="notice" role="status">{notice} <Link to="/bookings" className="inline-link">See bookings</Link></p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {event.availableSeats === 0 ? <Button disabled>All gone for now</Button> : hasStarted ? <Button disabled>This event has started</Button> : user ? <Button onClick={() => void makeBooking()} disabled={booking}>{booking ? "Saving your spot…" : "Book tickets ↗"}</Button> : <Link className="button button--primary" to={`/login?next=${encodeURIComponent(`/events/${event.id}`)}`}>Log in to book ↗</Link>}
        <p className="booking-box__footnote">Your booking is confirmed when the request succeeds.</p>
      </aside>
    </div>
  </div>;
}
