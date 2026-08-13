import { useAuth } from '../context/AuthContext';
import StudentDashboard from '../components/StudentDashboard';
import ClubAdminDashboard from '../components/ClubAdminDashboard';
import SiteAdminDashboard from '../components/SiteAdminDashboard';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Dashboard</h1>
        <p>Welcome back, {user.name}.</p>
      </div>

      {user.role === 'student' && <StudentDashboard />}
      {user.role === 'club_admin' && <ClubAdminDashboard />}
      {user.role === 'site_admin' && <SiteAdminDashboard />}
    </div>
  );
}
