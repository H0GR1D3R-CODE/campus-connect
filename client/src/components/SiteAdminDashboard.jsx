import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Loader from './Loader';

const emptyForm = { name: '', category: 'Technical', description: '', logoColor: '#4f46e5', adminEmail: '' };
const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Literary', 'Social Service', 'Arts', 'Other'];

export default function SiteAdminDashboard() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/clubs');
      setClubs(data.clubs);
    } catch (err) {
      setError('Could not load clubs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await api.post('/clubs', form);
      setForm(emptyForm);
      setMessage('Club created successfully.');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create club');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this club and all of its events? This cannot be undone.')) return;
    try {
      await api.delete(`/clubs/${id}`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete club');
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <section className="section">
        <h2>Create a new club</h2>
        <form className="card event-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input type="text" name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            Description
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} required />
          </label>
          <div className="form-row">
            <label>
              Category
              <select name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Badge color
              <input type="color" name="logoColor" value={form.logoColor} onChange={handleChange} />
            </label>
            <label>
              Assign admin (email, optional)
              <input
                type="email"
                name="adminEmail"
                value={form.adminEmail}
                onChange={handleChange}
                placeholder="existing user's email"
              />
            </label>
          </div>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Creating...' : 'Create club'}
          </button>
        </form>
      </section>

      <section className="section">
        <h2>All clubs ({clubs.length})</h2>
        <div className="manage-list">
          {clubs.map((club) => (
            <div key={club._id} className="manage-row card">
              <div>
                <h3>{club.name}</h3>
                <p className="muted">
                  {club.category} &middot;{' '}
                  {club.admins?.length > 0
                    ? club.admins.map((a) => a.name).join(', ')
                    : 'No admin assigned'}
                </p>
              </div>
              <div className="manage-row-actions">
                <Link to={`/clubs/${club._id}`} className="btn btn-ghost">
                  View
                </Link>
                <button className="btn btn-danger" onClick={() => handleDelete(club._id)}>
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
