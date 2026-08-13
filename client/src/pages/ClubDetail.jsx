import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import EventCard from '../components/EventCard';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';

export default function ClubDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [clubRes, eventsRes] = await Promise.all([
          api.get(`/clubs/${id}`),
          api.get('/events', { params: { club: id } }),
        ]);
        setClub(clubRes.data.club);
        setEvents(eventsRes.data.events);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load this club');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <Loader />;
  if (error) return <div className="page alert alert-error">{error}</div>;
  if (!club) return null;

  const canManage =
    user && (user.role === 'site_admin' || (user.role === 'club_admin' && user.club === club._id));

  const initials = club.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const upcoming = events.filter((e) => new Date(e.date) >= new Date());
  const past = events.filter((e) => new Date(e.date) < new Date());

  return (
    <div className="page">
      <div className="club-detail-header">
        <div className="club-avatar club-avatar-lg" style={{ backgroundColor: club.logoColor }}>
          {initials}
        </div>
        <div>
          <span className="tag">{club.category}</span>
          <h1>{club.name}</h1>
          <p>{club.description}</p>
          {canManage && (
            <Link to="/dashboard" className="btn btn-primary">
              Manage this club
            </Link>
          )}
        </div>
      </div>

      <section className="section">
        <h2>Upcoming events ({upcoming.length})</h2>
        {upcoming.length === 0 && <p className="empty-state">No upcoming events yet.</p>}
        <div className="grid">
          {upcoming.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      </section>

      {past.length > 0 && (
        <section className="section">
          <h2>Past events</h2>
          <div className="grid">
            {past.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
