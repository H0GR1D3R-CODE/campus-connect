import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

const emptyForm = { title: '', description: '', date: '', location: '', capacity: 0 };

export default function ClubAdminDashboard() {
  const { user } = useAuth();
  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [clubRes, eventsRes] = await Promise.all([
        api.get(`/clubs/${user.club}`),
        api.get('/events', { params: { club: user.club } }),
      ]);
      setClub(clubRes.data.club);
      setEvents(eventsRes.data.events);
    } catch (err) {
      setError('Could not load your club');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user.club) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: name === 'capacity' ? Number(value) : value }));
  };

  const startEdit = (event) => {
    setEditingId(event._id);
    setForm({
      title: event.title,
      description: event.description,
      date: new Date(event.date).toISOString().slice(0, 16),
      location: event.location,
      capacity: event.capacity,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, form);
      } else {
        await api.post('/events', { ...form, club: user.club });
      }
      cancelEdit();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save event');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event? This cannot be undone.')) return;
    try {
      await api.delete(`/events/${id}`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete event');
    }
  };

  if (!user.club) {
    return <p className="empty-state">You are not currently assigned to manage a club.</p>;
  }

  if (loading) return <Loader />;

  return (
    <>
      {club && (
        <p className="muted">
          Managing <Link to={`/clubs/${club._id}`}>{club.name}</Link>
        </p>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <section className="section">
        <h2>{editingId ? 'Edit event' : 'Create a new event'}</h2>
        <form className="card event-form" onSubmit={handleSubmit}>
          <label>
            Title
            <input type="text" name="title" value={form.title} onChange={handleChange} required />
          </label>
          <label>
            Description
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} required />
          </label>
          <div className="form-row">
            <label>
              Date &amp; time
              <input type="datetime-local" name="date" value={form.date} onChange={handleChange} required />
            </label>
            <label>
              Location
              <input type="text" name="location" value={form.location} onChange={handleChange} required />
            </label>
            <label>
              Capacity (0 = unlimited)
              <input type="number" name="capacity" min="0" value={form.capacity} onChange={handleChange} />
            </label>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create event'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-ghost" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="section">
        <h2>Your events ({events.length})</h2>
        {events.length === 0 && <p className="empty-state">No events yet - create your first one above.</p>}
        <div className="manage-list">
          {events.map((event) => (
            <div key={event._id} className="manage-row card">
              <div>
                <h3>{event.title}</h3>
                <p className="muted">
                  {new Date(event.date).toLocaleString('en-IN')} &middot; {event.location} &middot;{' '}
                  {event.attendeeCount} attending
                </p>
              </div>
              <div className="manage-row-actions">
                <Link to={`/events/${event._id}`} className="btn btn-ghost">
                  View
                </Link>
                <button className="btn btn-ghost" onClick={() => startEdit(event)}>
                  Edit
                </button>
                <button className="btn btn-danger" onClick={() => handleDelete(event._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
