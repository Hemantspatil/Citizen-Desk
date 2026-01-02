import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  
  const handleLogout = (e) => {
    e.preventDefault(); // Prevent link navigation if clicked
    localStorage.clear();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xl bg-slate-900 text-white shadow-md group-hover:bg-blue-600 transition-colors">
              C
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
              Citizen Desk
            </span>
          </Link>

          {/* Navigation Area */}
          <div className="flex items-center space-x-8">
            
            {/* Global Links (Visible to everyone) */}
            <Link to="/community" className="text-slate-600 hover:text-blue-600 font-medium transition">
              Community
            </Link>

            {user ? (
              <>
                <Link to="/dashboard" className="text-slate-600 hover:text-blue-600 font-medium transition">
                  Dashboard
                </Link>
                
                {/* User Profile Section (Clickable) */}
                <div className="flex items-center gap-4 pl-6 border-l border-slate-200 ml-2">
                    <Link to="/profile" className="flex items-center gap-3 group">
                        {/* Avatar Circle */}
                        <div className="w-9 h-9 bg-blue-50 text-blue-600 border border-blue-100 rounded-full flex items-center justify-center font-bold text-sm shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>
                        
                        {/* User Name & Role */}
                        <div className="hidden md:block text-left">
                            <p className="text-sm font-bold text-slate-800 leading-none group-hover:text-blue-700 transition-colors">{user.name}</p>
                            <p className="text-[10px] text-slate-500 font-medium uppercase mt-1">{user.role}</p>
                        </div>
                    </Link>
                    
                    {/* Logout Icon Button */}
                    <button 
                        onClick={handleLogout} 
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition"
                        title="Logout"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                        </svg>
                    </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-600 hover:text-blue-600 font-medium transition">
                  Login
                </Link>
                <Link to="/register" className="px-6 py-2.5 rounded-lg font-bold transition shadow-md bg-slate-900 hover:bg-slate-800 text-white shadow-slate-900/20">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;