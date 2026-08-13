import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [myRsvp, setMyRsvp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rsvpBusy, setRsvpBusy] = useState(false);
  const [attendees, setAttendees] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data.event);
      setMyRsvp(data.myRsvp);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load this event');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const canManage =
    user &&
    event &&
    (user.role === 'site_admin' || (user.role === 'club_admin' && user.club === event.club?._id));

  const handleRsvp = async () => {
    setRsvpBusy(true);
    try {
      if (myRsvp === 'going') {
        await api.delete(`/events/${id}/rsvp`);
      } else {
        await api.post(`/events/${id}/rsvp`);
      }
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update RSVP');
    } finally {
      setRsvpBusy(false);
    }
  };

  const loadAttendees = async () => {
    try {
      const { data } = await api.get(`/events/${id}/attendees`);
      setAttendees(data.attendees);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load attendees');
    }
  };

  if (loading) return <Loader />;
  if (error && !event) return <div className="page alert alert-error">{error}</div>;
  if (!event) return null;

  const isPast = new Date(event.date) < new Date();
  const isFull = event.capacity > 0 && event.attendeeCount >= event.capacity && myRsvp !== 'going';

  return (
    <div className="page">
      <div className="event-detail card">
        {event.club && (
          <Link to={`/clubs/${event.club._id}`} className="tag">
            {event.club.name}
          </Link>
        )}
        <h1>{event.title}</h1>
        <p className="event-detail-meta">
          {formatDate(event.date)} &middot; {event.location}
        </p>
        <p className="event-detail-description">{event.description}</p>

        <div className="event-detail-stats">
          <span>
            <strong>{event.attendeeCount}</strong> attending
          </span>
          {event.capacity > 0 && (
            <span>
              <strong>{event.capacity}</strong> capacity
            </span>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {!isPast && user && user.role === 'student' && (
          <button
            className={myRsvp === 'going' ? 'btn btn-danger' : 'btn btn-primary'}
            onClick={handleRsvp}
            disabled={rsvpBusy || isFull}
          >
            {rsvpBusy
              ? 'Please wait...'
              : myRsvp === 'going'
              ? 'Cancel my RSVP'
              : isFull
              ? 'Event full'
              : 'RSVP to this event'}
          </button>
        )}

        {!user && !isPast && (
          <p>
            <Link to="/login" state={{ from: `/events/${id}` }}>
              Log in
            </Link>{' '}
            to RSVP to this event.
          </p>
        )}

        {isPast && <p className="empty-state">This event has already happened.</p>}

        {canManage && (
          <div className="attendee-section">
            {attendees === null ? (
              <button className="btn btn-ghost" onClick={loadAttendees}>
                View attendee list
              </button>
            ) : (
              <>
                <h3>Attendees ({attendees.length})</h3>
                {attendees.length === 0 && <p className="empty-state">No RSVPs yet.</p>}
                <ul className="attendee-list">
                  {attendees.map((a) => (
                    <li key={a._id}>
                      {a.user.name} <span className="muted">{a.user.email}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
