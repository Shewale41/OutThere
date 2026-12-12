import { useEffect, useMemo, useState, type FormEvent } from "react";
import { EventCard } from "../components/events/EventCard";
import { Button } from "../components/ui/Button";
import { listEvents, searchEvents } from "../services/events";
import { ApiError } from "../services/api";
import type { EventFilters, EventItem } from "../types/api";

const emptyFilters = { name: "", venue: "", category: "", dateFrom: "", dateTo: "", minPrice: "", maxPrice: "" };

export function DiscoverPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [activeCategory, setActiveCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function loadAll() {
    setLoading(true); setError(""); setSearched(false);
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

  const categories = useMemo(() => [...new Set(events.map((event) => event.category))], [events]);

  function setField(key: keyof typeof emptyFilters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
    if (key === "category") setActiveCategory(value);
  }

  async function runSearch() {
    setLoading(true); setError(""); setSearched(true);
    const query: EventFilters = {
      ...(filters.name.trim() && { name: filters.name.trim() }),
      ...(filters.venue.trim() && { venue: filters.venue.trim() }),
      ...(filters.category && { category: filters.category }),
      ...(filters.dateFrom && { dateFrom: `${filters.dateFrom}T00:00:00.000Z` }),
      ...(filters.dateTo && { dateTo: `${filters.dateTo}T23:59:59.999Z` }),
      ...(filters.minPrice !== "" && { minPrice: Number(filters.minPrice) }),
      ...(filters.maxPrice !== "" && { maxPrice: Number(filters.maxPrice) }),
    };
    try { setEvents(await searchEvents(query)); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Search couldn’t be completed."); }
    finally { setLoading(false); }
  }

  function applySearch(event: FormEvent) {
    event.preventDefault();
    void runSearch();
  }

  async function pickCategory(category: string) {
    const next = category === activeCategory ? "" : category;
    setActiveCategory(next); setFilters((current) => ({ ...current, category: next }));
    setLoading(true); setError(""); setSearched(Boolean(next));
    try { setEvents(next ? await searchEvents({ category: next }) : await listEvents()); }
    catch (err) { setError(err instanceof ApiError ? err.message : "Could not filter events."); }
    finally { setLoading(false); }
  }

  function clearFilters() {
    setFilters(emptyFilters); setActiveCategory(""); void loadAll();
  }

  return (
    <>
      <div className="page-wrap" id="top">
        <section className="hero-section">
          <div>
            <p className="eyebrow">A little less scrolling, a little more living</p>
            <h1 className="hero-title">Find your next<br /><em>good night.</em></h1>
            <p className="hero-subtitle">Live music, new ideas, familiar faces. Make room for something worth remembering.</p>
          </div>
          <aside className="hero-aside" aria-label="Out There note">
            <div className="hero-aside__top"><span>FIELD NOTES · 001</span><span className="hero-aside__symbol">✳</span></div>
            <p className="hero-aside__line">Your group chat called. It wants a plan.</p>
            <p className="hero-aside__note">Good things happen out there.</p>
          </aside>
        </section>

        <form className="filter-panel" onSubmit={applySearch} aria-label="Find an event">
          <div className="field">
            <label htmlFor="search-name">What sounds good?</label>
            <input id="search-name" className="input" placeholder="Event name" value={filters.name} onChange={(event) => setField("name", event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="search-venue">Where?</label>
            <input id="search-venue" className="input" placeholder="Venue or area" value={filters.venue} onChange={(event) => setField("venue", event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="search-category">The kind of thing</label>
            <select id="search-category" className="select" value={filters.category} onChange={(event) => setField("category", event.target.value)}>
              <option value="">Any category</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>
          <div className="filter-actions">
            <Button type="submit">Find events <span aria-hidden="true">↗</span></Button>
            {(searched || activeCategory) && <Button type="button" variant="secondary" onClick={clearFilters}>Clear</Button>}
          </div>
          <div className="filter-panel__more">
            <div className="field"><label htmlFor="date-from">From</label><input id="date-from" className="input" type="date" value={filters.dateFrom} onChange={(event) => setField("dateFrom", event.target.value)} /></div>
            <div className="field"><label htmlFor="date-to">Through</label><input id="date-to" className="input" type="date" value={filters.dateTo} onChange={(event) => setField("dateTo", event.target.value)} /></div>
            <div className="field"><label htmlFor="min-price">Min price (₹)</label><input id="min-price" className="input" type="number" min="0" step="1" placeholder="0" value={filters.minPrice} onChange={(event) => setField("minPrice", event.target.value)} /></div>
            <div className="field"><label htmlFor="max-price">Max price (₹)</label><input id="max-price" className="input" type="number" min="0" step="1" placeholder="Any" value={filters.maxPrice} onChange={(event) => setField("maxPrice", event.target.value)} /></div>
          </div>
        </form>

        {categories.length > 0 && <div className="category-row" aria-label="Browse by category">
          <span className="category-label">A shortcut to</span>
          <button className={`category-chip ${!activeCategory ? "category-chip--active" : ""}`} type="button" onClick={() => void pickCategory("")}>Everything</button>
          {categories.slice(0, 8).map((category) => <button key={category} type="button" className={`category-chip ${activeCategory === category ? "category-chip--active" : ""}`} onClick={() => void pickCategory(category)}>{category}</button>)}
        </div>}

        <div className="section-head">
          <div><p className="section-kicker">Make a little space in your calendar</p><h2 className="section-title">{searched ? "Your kind of plans" : "Coming up out there"}</h2></div>
          {!loading && <p className="section-note">{events.length} {events.length === 1 ? "event" : "events"} on the list</p>}
        </div>

        {error && <div className="error-state" role="alert"><span className="empty-state__mark">↯</span><h3>We lost the signal</h3><p>{error}</p><Button onClick={() => void (searched ? runSearch() : loadAll())}>Try again</Button></div>}
        {loading && <div className="loading-grid" aria-label="Loading events"><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div>}
        {!loading && !error && events.length > 0 && <div className="event-grid">
          {events.map((event, index) => <EventCard key={event.id} event={event} featured={!searched && index === 0} />)}
        </div>}
        {!loading && !error && events.length === 0 && <div className="empty-state"><span className="empty-state__mark">✳</span><h3>{searched ? "Nothing on that wavelength yet" : "The calendar’s taking a breath"}</h3><p>{searched ? "Try another category or loosen up those filters. The good stuff is out there." : "Check back soon. New plans will find their way here."}</p>{searched && <Button variant="secondary" onClick={clearFilters}>Reset filters</Button>}</div>}
      </div>
    </>
  );
}
