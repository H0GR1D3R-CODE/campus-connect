import { Link } from 'react-router-dom';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export default function EventCard({ event, showClub = false }) {
  const isPast = new Date(event.date) < new Date();

  return (
    <Link to={`/events/${event._id}`} className="card event-card">
      <div className="event-card-header">
        <span className="event-date">{formatDate(event.date)}</span>
        {isPast && <span className="tag tag-muted">Past</span>}
      </div>
      <h3>{event.title}</h3>
      {showClub && event.club && <p className="event-club-name">{event.club.name}</p>}
      <p className="event-location">{event.location}</p>
      <div className="event-card-footer">
        <span>{event.attendeeCount ?? 0} attending</span>
        {event.capacity > 0 && <span>Capacity: {event.capacity}</span>}
      </div>
    </Link>
  );
}
