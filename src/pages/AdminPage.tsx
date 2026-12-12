import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { EventImage } from "../components/events/EventImage";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../services/api";
import { addSeats, createEvent, deleteEvent, listEvents, updateEvent } from "../services/events";
import type { EventInput, EventItem } from "../types/api";
import { formatEventDate, formatMoney, isValidUrl } from "../utils/format";

interface EventFormState {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDate: string;
  ticketPrice: string;
  totalSeats: string;
  imageUrl: string;
}

const blankForm: EventFormState = { eventCode: "", name: "", venue: "", category: "", eventDate: "", ticketPrice: "", totalSeats: "", imageUrl: "" };

function localDateValue(value: string) {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

function fromEvent(event: EventItem): EventFormState {
  return {
    eventCode: event.eventCode, name: event.name, venue: event.venue,
    category: event.category, eventDate: localDateValue(event.eventDate),
    ticketPrice: String(Number(event.ticketPrice)), totalSeats: String(event.totalSeats),
    imageUrl: event.imageUrl ?? "",
  };
}

function toPayload(form: EventFormState): Omit<EventInput, "imageUrl"> {
  return {
    eventCode: form.eventCode.trim(), name: form.name.trim(), venue: form.venue.trim(),
    category: form.category.trim(), eventDate: new Date(form.eventDate).toISOString(),
    ticketPrice: Number(form.ticketPrice), totalSeats: Number(form.totalSeats),
  };
}

type Confirmation = { kind: "delete" | "seats"; event: EventItem } | null;

export function AdminPage() {
  const { token, user } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<EventFormState>(blankForm);
  const [editing, setEditing] = useState<EventItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dialog, setDialog] = useState<Confirmation>(null);
  const [seatCount, setSeatCount] = useState("10");

  async function refresh() {
    setLoading(true); setError("");
    try { setEvents(await listEvents()); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not load events."); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    let cancelled = false;
    listEvents()
      .then((result) => { if (!cancelled) setEvents(result); })
      .catch((err: unknown) => { if (!cancelled) setError(err instanceof ApiError ? err.message : "Could not load events."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  function startCreate() {
    setEditing(null); setForm(blankForm); setShowForm(true); setError(""); setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startEdit(event: EventItem) {
    setEditing(event); setForm(fromEvent(event)); setShowForm(true); setError(""); setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setField(key: keyof EventFormState, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function saveEvent(event: FormEvent) {
    event.preventDefault(); setError(""); setNotice("");
    if (!token) { setError("Sign in with an admin account to save events."); return; }
    if (form.imageUrl.trim() && !isValidUrl(form.imageUrl.trim())) { setError("Enter a valid image URL, or leave the field empty."); return; }
    setBusy(true);
    try {
      const payload = toPayload(form);
      if (editing) await updateEvent(editing.id, { ...payload, imageUrl: form.imageUrl.trim() || null }, token);
      else {
        const imageUrl = form.imageUrl.trim();
        const createPayload: EventInput = imageUrl ? { ...payload, imageUrl } : payload;
        await createEvent(createPayload, token);
      }
      setShowForm(false); setEditing(null); setForm(blankForm);
      setNotice(editing ? "Event details updated." : "Your event is out there.");
      await refresh();
    } catch (err) { setError(err instanceof ApiError ? err.message : "The event couldn’t be saved."); }
    finally { setBusy(false); }
  }

  async function confirmAction() {
    if (!dialog || !token) { setError("Sign in with an admin account to manage events."); return; }
    setBusy(true); setError(""); setNotice("");
    try {
      if (dialog.kind === "delete") {
        await deleteEvent(dialog.event.id, token);
        setNotice(`${dialog.event.name} was removed from upcoming events.`);
      } else {
        const count = Number(seatCount);
        if (!Number.isInteger(count) || count <= 0) throw new Error("Enter a positive whole number of seats.");
        await addSeats(dialog.event.id, count, token);
        setNotice(`${count} seats added to ${dialog.event.name}.`);
      }
      setDialog(null); await refresh();
    } catch (err) { setError(err instanceof ApiError || err instanceof Error ? err.message : "That action couldn’t be completed."); }
    finally { setBusy(false); }
  }

  const previewUrl = isValidUrl(form.imageUrl.trim()) ? form.imageUrl.trim() : null;

  return <div className="page-wrap">
    <header className="page-intro">
      <div><p className="eyebrow">The people behind the plans</p><h1>Set the scene, <em>admin.</em></h1><p>Keep every event feeling like it belongs in the same good place.</p></div>
      {!showForm && <Button onClick={startCreate}>Create an event <span aria-hidden="true">＋</span></Button>}
    </header>
    {user?.role !== "ADMIN" && <div className="notice-row"><p className="form-error" role="status">Admin tools are visible here, but the API only allows an authenticated ADMIN account to make changes.</p></div>}
    {notice && <div className="notice-row"><p className="notice" role="status">{notice}</p></div>}
    {error && !showForm && <div className="notice-row"><p className="form-error" role="alert">{error}</p><Button variant="secondary" onClick={() => void refresh()}>Retry</Button></div>}

    {showForm && <form className="event-form" onSubmit={saveEvent}>
      <div className="event-form__head"><div><p className="section-kicker">{editing ? "Make it just right" : "A new reason to go out"}</p><h2>{editing ? "Edit event" : "Create an event"}</h2></div><Button type="button" variant="quiet" onClick={() => { setShowForm(false); setError(""); }}>Close ×</Button></div>
      <div className="event-form-grid">
        <div className="field"><label htmlFor="event-code">Event code</label><input id="event-code" className="input" required maxLength={50} value={form.eventCode} onChange={(event) => setField("eventCode", event.target.value)} /></div>
        <div className="field"><label htmlFor="event-name">Event name</label><input id="event-name" className="input" required maxLength={255} value={form.name} onChange={(event) => setField("name", event.target.value)} /></div>
        <div className="field"><label htmlFor="event-venue">Venue</label><input id="event-venue" className="input" required maxLength={255} value={form.venue} onChange={(event) => setField("venue", event.target.value)} /></div>
        <div className="field"><label htmlFor="event-category">Category</label><input id="event-category" className="input" required maxLength={100} placeholder="Music, food, art…" value={form.category} onChange={(event) => setField("category", event.target.value)} /></div>
        <div className="field"><label htmlFor="event-date">Date &amp; time</label><input id="event-date" className="input" type="datetime-local" required value={form.eventDate} onChange={(event) => setField("eventDate", event.target.value)} /></div>
        <div className="field"><label htmlFor="event-price">Ticket price (₹)</label><input id="event-price" className="input" type="number" min="0" step="0.01" required value={form.ticketPrice} onChange={(event) => setField("ticketPrice", event.target.value)} /></div>
        <div className="field"><label htmlFor="event-seats">Total seats</label><input id="event-seats" className="input" type="number" min="1" step="1" required value={form.totalSeats} onChange={(event) => setField("totalSeats", event.target.value)} /></div>
        <div className="field"><label htmlFor="event-image-url">Image URL</label><input id="event-image-url" className="input" type="url" placeholder="https://…" value={form.imageUrl} onChange={(event) => setField("imageUrl", event.target.value)} /><span className="field-label">Paste a direct image link. Uploads aren’t supported yet.</span></div>
      </div>
      {form.imageUrl && <div className="image-preview"><div className="image-preview__box"><EventImage src={previewUrl} alt={form.name || "Event image preview"} /></div><div className="image-preview__copy"><strong>{previewUrl ? "Image preview" : "Preview unavailable"}</strong>{previewUrl ? "This is how the event image will appear on cards." : "Use a complete URL beginning with http:// or https://."}{editing && <div><button className="filter-reset" type="button" onClick={() => setField("imageUrl", "")}>Clear existing image</button></div>}</div></div>}
      {error && <p className="form-error" role="alert" style={{ marginTop: 14 }}>{error}</p>}
      <div className="form-actions"><Button type="submit" disabled={busy}>{busy ? "Saving…" : editing ? "Save event ↗" : "Publish event ↗"}</Button><Button type="button" variant="secondary" onClick={() => { setShowForm(false); setError(""); }}>Cancel</Button></div>
    </form>}

    <div className="section-head"><div><p className="section-kicker">The current line-up</p><h2 className="section-title">Upcoming events</h2></div><p className="section-note">{events.length} {events.length === 1 ? "event" : "events"}</p></div>
    {loading && <div className="loading-grid"><div className="skeleton" /><div className="skeleton" /></div>}
    {!loading && !error && events.length === 0 && <div className="empty-state"><span className="empty-state__mark">✳</span><h3>Nothing on the calendar just yet</h3><p>Make the first plan and give people somewhere to be.</p><Button onClick={startCreate}>Create an event ↗</Button></div>}
    {!loading && !error && events.length > 0 && <div className="admin-list">{events.map((event) => <article className="admin-row" key={event.id}>
      <div className="admin-row__image"><EventImage src={event.imageUrl} alt={event.name} /></div>
      <div><h3>{event.name}</h3><p>{formatEventDate(event.eventDate).full} · {event.venue} · {formatMoney(event.ticketPrice)}</p></div>
      <span className="admin-row__metric">{event.availableSeats} / {event.totalSeats} seats</span>
      <Link className="inline-link" to={`/events/${event.id}`}>View</Link>
      <div className="admin-row__actions"><Button variant="secondary" onClick={() => startEdit(event)}>Edit</Button><Button variant="secondary" onClick={() => { setDialog({ kind: "seats", event }); setSeatCount("10"); }}>Add seats</Button><Button variant="danger" onClick={() => setDialog({ kind: "delete", event })}>Delete</Button></div>
    </article>)}</div>}

    {dialog && <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null); }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="admin-dialog-title">
        <p className="eyebrow">{dialog.kind === "delete" ? "One last check" : "Make more room"}</p>
        <h2 id="admin-dialog-title">{dialog.kind === "delete" ? "Delete this event?" : "Add seats to this event"}</h2>
        <p>{dialog.kind === "delete" ? `“${dialog.event.name}” will be removed from the upcoming event list. Existing booking records remain in the system.` : `Add more capacity for “${dialog.event.name}”. Existing bookings stay untouched.`}</p>
        {dialog.kind === "seats" && <div className="field"><label htmlFor="add-seat-count">Number of seats to add</label><input id="add-seat-count" className="input" type="number" min="1" step="1" value={seatCount} onChange={(event) => setSeatCount(event.target.value)} /></div>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog__actions"><Button variant="quiet" onClick={() => { setDialog(null); setError(""); }}>Cancel</Button><Button variant={dialog.kind === "delete" ? "danger" : "primary"} disabled={busy} onClick={() => void confirmAction()}>{busy ? "Working…" : dialog.kind === "delete" ? "Delete event" : "Add seats"}</Button></div>
      </section>
    </div>}
  </div>;
}
