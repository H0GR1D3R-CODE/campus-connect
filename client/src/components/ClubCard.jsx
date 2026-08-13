import { Link } from 'react-router-dom';

export default function ClubCard({ club }) {
  const initials = club.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <Link to={`/clubs/${club._id}`} className="card club-card">
      <div className="club-avatar" style={{ backgroundColor: club.logoColor }}>
        {initials}
      </div>
      <div className="club-card-body">
        <h3>{club.name}</h3>
        <span className="tag">{club.category}</span>
        <p>{club.description}</p>
      </div>
    </Link>
  );
}
