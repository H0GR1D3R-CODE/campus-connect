import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="hero">
      <div className="hero-content">
        <h1>Discover clubs. Show up to events. Stay connected.</h1>
        <p>
          Campus Connect is where students find clubs that match their interests, RSVP to events
          in a couple of clicks, and club admins keep everything organized in one place.
        </p>
        <div className="hero-actions">
          <Link to="/clubs" className="btn btn-primary btn-lg">
            Browse Clubs
          </Link>
          {!user && (
            <Link to="/register" className="btn btn-ghost btn-lg">
              Create an account
            </Link>
          )}
        </div>
      </div>
      <div className="hero-features">
        <div className="feature-card">
          <h3>For students</h3>
          <p>Browse every club on campus, view upcoming events and RSVP in one click.</p>
        </div>
        <div className="feature-card">
          <h3>For club admins</h3>
          <p>Create and manage events for your club, and see exactly who's coming.</p>
        </div>
        <div className="feature-card">
          <h3>For site admins</h3>
          <p>Onboard new clubs and keep the whole campus directory up to date.</p>
        </div>
      </div>
    </div>
  );
}
