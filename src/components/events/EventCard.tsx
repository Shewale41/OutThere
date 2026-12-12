import { Link } from "react-router-dom";
import type { EventItem } from "../../types/api";
import { formatEventDate, formatMoney } from "../../utils/format";
import { EventImage } from "./EventImage";

export function EventCard({ event, featured = false }: { event: EventItem; featured?: boolean }) {
  const date = formatEventDate(event.eventDate);
  const lowSeats = event.availableSeats > 0 && event.availableSeats <= 10;

  return (
    <Link to={`/events/${event.id}`} className={`event-card ${featured ? "event-card--featured" : ""}`}>
      <div className="event-card__visual">
        <EventImage src={event.imageUrl} alt={event.name} />
        <span className="date-ticket"><b>{date.day}</b><span>{date.month}</span></span>
        <span className="event-card__category">{event.category}</span>
      </div>
      <div className="event-card__body">
        <div className="event-card__title-row">
          <h3>{event.name}</h3>
          <span className="event-card__arrow" aria-hidden="true">↗</span>
        </div>
        <p className="event-card__venue">⌖ <span>{event.venue}</span></p>
        <div className="event-card__bottom">
          <span className="event-card__price">{formatMoney(event.ticketPrice)} <small>/ ticket</small></span>
          {event.availableSeats === 0 ? <span className="stock stock--sold">Sold out</span> :
            lowSeats ? <span className="stock stock--low">Only {event.availableSeats} left</span> :
              <span className="stock">{event.availableSeats} spots</span>}
        </div>
      </div>
    </Link>
  );
}
