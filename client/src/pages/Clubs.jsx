import { useEffect, useState } from 'react';
import api from '../api/axios';
import ClubCard from '../components/ClubCard';
import Loader from '../components/Loader';

const CATEGORIES = ['Technical', 'Cultural', 'Sports', 'Literary', 'Social Service', 'Arts', 'Other'];

export default function Clubs() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchClubs = async () => {
      setLoading(true);
      try {
        const params = {};
        if (category) params.category = category;
        if (search) params.search = search;
        const { data } = await api.get('/clubs', { params });
        setClubs(data.clubs);
      } catch (err) {
        setError('Could not load clubs');
      } finally {
        setLoading(false);
      }
    };
    const debounce = setTimeout(fetchClubs, 250);
    return () => clearTimeout(debounce);
  }, [category, search]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Clubs</h1>
        <p>Explore every club on campus and find your people.</p>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Search clubs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading && <Loader />}
      {error && <div className="alert alert-error">{error}</div>}
      {!loading && !error && clubs.length === 0 && <p className="empty-state">No clubs found.</p>}

      <div className="grid">
        {clubs.map((club) => (
          <ClubCard key={club._id} club={club} />
        ))}
      </div>
    </div>
  );
}
