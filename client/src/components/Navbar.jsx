import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Campus<span>Connect</span>
        </Link>
        <nav className="nav-links">
          <Link to="/clubs">Clubs</Link>
          {user && <Link to="/dashboard">Dashboard</Link>}
          {user ? (
            <div className="nav-user">
              <span className="nav-user-name">{user.name}</span>
              <span className={`role-badge role-${user.role}`}>{user.role.replace('_', ' ')}</span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Log out
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
