import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home'; // Import the new Home page
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ReportComplaint from './pages/ReportComplaint';
import Navbar from './components/Navbar';
import CitizenDashboard from './pages/CitizenDashboard';
import TrackComplaint from './pages/TrackComplaint';
import Profile from './pages/Profile'; // Import Profile
import { ToastContainer } from 'react-toastify';

function App() {
  return (
    <BrowserRouter>
      <Navbar /> 
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar={false} newestOnTop={true} closeOnClick rtl={false} draggable pauseOnHover theme="light" />
      {/* Removed "container" class here so the Home hero section can be full-width */}
      <div className=""> 
        <Routes>
          {/* Change: Home is now the default path */}
          <Route path="/" element={<Home />} />
          
          {/* Change: Login is now at /login */}
          <Route path="/login" element={<Login />} />
          
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/report" element={<ReportComplaint />} />
          <Route path="/track/:id" element={<TrackComplaint />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;