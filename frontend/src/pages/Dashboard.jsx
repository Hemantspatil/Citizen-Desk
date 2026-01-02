import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Import Child Dashboards
import CitizenDashboard from './CitizenDashboard';
import WorkerDashboard from './WorkerDashboard';
import OfficerDashboard from './OfficerDashboard';
import AdminDashboard from './AdminDashboard'; // <--- New Import

const Dashboard = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  // 1. Safety Check
  useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  if (!user) return null;

  // 2. ROLE BASED ROUTING
  switch (user.role) {
    case 'citizen':
      return <CitizenDashboard />;
      
    case 'worker':
      return <WorkerDashboard />;
      
    case 'officer':
      return <OfficerDashboard />;

    case 'admin':
      return <AdminDashboard />; // <--- Admin Route
      
    default:
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
          <h1 className="text-2xl font-bold text-slate-800">Access Denied</h1>
          <p className="text-slate-500 mt-2">Unknown User Role: {user.role}</p>
          <button 
            onClick={() => { localStorage.clear(); navigate('/'); }} 
            className="mt-6 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>
      );
  }
};

export default Dashboard;