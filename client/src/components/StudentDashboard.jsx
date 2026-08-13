import { useEffect, useState } from 'react';
import api from '../api/axios';
import EventCard from './EventCard';
import Loader from './Loader';

export default function StudentDashboard() {
  const [rsvps, setRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/rsvps/me');
        setRsvps(data.rsvps);
      } catch (err) {
        setError('Could not load your RSVPs');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Loader />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const upcoming = rsvps.filter((r) => r.event && new Date(r.event.date) >= new Date());
  const past = rsvps.filter((r) => r.event && new Date(r.event.date) < new Date());

  return (
    <>
      <section className="section">
        <h2>Upcoming events you're going to ({upcoming.length})</h2>
        {upcoming.length === 0 && (
          <p className="empty-state">You haven't RSVPed to anything yet - go browse some clubs.</p>
        )}
        <div className="grid">
          {upcoming.map((r) => (
            <EventCard key={r._id} event={{ ...r.event, club: r.event.club }} showClub />
          ))}
        </div>
      </section>

      {past.length > 0 && (
        <section className="section">
          <h2>Past events you attended</h2>
          <div className="grid">
            {past.map((r) => (
              <EventCard key={r._id} event={{ ...r.event, club: r.event.club }} showClub />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
