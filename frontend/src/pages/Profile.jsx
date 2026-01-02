import { useEffect, useState, useMemo } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const Profile = () => {
  const navigate = useNavigate();
  // Ensure we handle potential null values safely
  const user = JSON.parse(localStorage.getItem('user'));
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    if (!user) navigate('/');
  }, [user, navigate]);

  // Fetch Activity Data for Stats
  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const url = `/complaints?role=${user?.role}&userId=${user?._id}&department=${user?.department || ''}`;
        const { data } = await API.get(url);
        setComplaints(data);
      } catch (err) {
        console.error("Failed to load stats");
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchActivity();
  }, [user]);

  // --- STATS LOGIC ---
  const stats = useMemo(() => {
    const total = complaints.length;
    const resolved = complaints.filter(c => c.status === 'Resolved').length;
    const pending = total - resolved;
    return { total, resolved, pending };
  }, [complaints]);

  // Determine Rank based on Resolved issues
  const getRank = () => {
    if (user?.role !== 'citizen') return user?.role.toUpperCase(); 
    if (stats.resolved >= 10) return "Civic Champion 🏆";
    if (stats.resolved >= 5) return "Community Hero 🏅";
    if (stats.resolved >= 1) return "Active Citizen ⭐";
    return "New Member 👋";
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.info("Logged out successfully");
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      
      {/* --- HERO BANNER --- */}
      <div className="h-48 bg-gradient-to-r from-slate-800 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-blue-500 rounded-full blur-[80px] opacity-20"></div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-20 relative z-10">
        
        {/* --- PROFILE CARD --- */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 md:p-8 flex flex-col md:flex-row items-center md:items-end gap-6"
        >
          {/* Avatar */}
          <div className="w-32 h-32 rounded-2xl bg-white p-1 shadow-md -mt-20 md:-mt-24 relative group">
            <div className="w-full h-full bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-5xl font-bold text-white shadow-inner">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="absolute bottom-2 right-2 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full" title="Online"></div>
          </div>

          {/* User Info */}
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl font-bold text-slate-900">{user.name}</h1>
            <p className="text-slate-500 font-medium mb-1">{user.email}</p>
            {/* Added Phone Display */}
            <p className="text-slate-400 text-sm font-medium flex items-center justify-center md:justify-start gap-1">
               📞 {user.phone || "No phone added"}
            </p>

            <div className="flex flex-wrap gap-2 mt-3 justify-center md:justify-start">
               <span className="bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                 {user.role}
               </span>
               {user.department && (
                 <span className="bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                   {user.department}
                 </span>
               )}
               <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                 {getRank()}
               </span>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex gap-3">
            <button 
              onClick={handleLogout}
              className="px-6 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-bold text-sm transition"
            >
              Logout
            </button>
          </div>
        </motion.div>


        {/* --- GRID SECTION --- */}
        <div className="grid md:grid-cols-3 gap-8 mt-8">
          
          {/* LEFT: Stats & Details Column */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-1 space-y-6"
          >
            {/* Impact Scorecard */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6">Your Impact</h3>
              
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-3xl font-bold text-slate-800">{stats.total}</span>
                    <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded text-slate-500">TOTAL</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-slate-800 h-full rounded-full" style={{ width: '100%' }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-3xl font-bold text-emerald-600">{stats.resolved}</span>
                    <span className="text-xs font-bold bg-emerald-50 px-2 py-1 rounded text-emerald-600">RESOLVED</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${stats.total ? (stats.resolved / stats.total) * 100 : 0}%` }}></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-3xl font-bold text-amber-500">{stats.pending}</span>
                    <span className="text-xs font-bold bg-amber-50 px-2 py-1 rounded text-amber-600">PENDING</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-400 h-full rounded-full" style={{ width: `${stats.total ? (stats.pending / stats.total) * 100 : 0}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Account & Contact Details */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
               <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Account Details</h3>
               <ul className="space-y-4 text-sm">
                  <li className="flex justify-between border-b border-slate-50 pb-2">
                    <span className="text-slate-500">Member Since</span>
                    <span className="font-semibold text-slate-800">2025</span>
                  </li>
                  <li className="flex justify-between border-b border-slate-50 pb-2">
                    <span className="text-slate-500">Status</span>
                    <span className="font-semibold text-emerald-600">Active</span>
                  </li>
                  <li className="flex flex-col gap-1 border-b border-slate-50 pb-2">
                    <span className="text-slate-500 text-xs uppercase">Location</span>
                    <span className="font-semibold text-slate-800 truncate">{user.address || "Nagpur, India"}</span>
                  </li>
               </ul>
            </div>
          </motion.div>

          {/* RIGHT: Settings/Mock Form */}
          <motion.div 
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             transition={{ delay: 0.2 }}
             className="md:col-span-2"
          >
            <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Profile Settings</h3>
              
              <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                
                {/* Name & Email Row */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-500 mb-2">Full Name</label>
                    <input type="text" defaultValue={user.name} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 outline-none transition" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-500 mb-2">Email Address</label>
                    <input type="email" defaultValue={user.email} disabled className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-100 text-slate-500 font-medium cursor-not-allowed" />
                  </div>
                </div>

                {/* Phone & Address Row */}
                <div className="grid md:grid-cols-2 gap-6">
                   <div>
                    <label className="block text-sm font-medium text-slate-500 mb-2">Phone Number</label>
                    <input type="tel" defaultValue={user.phone} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 outline-none transition" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-500 mb-2">Residential Address</label>
                    <input type="text" defaultValue={user.address} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 outline-none transition" />
                  </div>
                </div>

                <div>
                   <label className="block text-sm font-medium text-slate-500 mb-2">Bio / About</label>
                   <textarea rows="3" placeholder="Tell us about yourself..." className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 outline-none transition"></textarea>
                </div>

                <div className="pt-6 border-t border-slate-100">
                   <h4 className="text-sm font-bold text-slate-900 mb-4">Change Password</h4>
                   <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">New Password</label>
                        <input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-blue-500 transition" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Confirm Password</label>
                        <input type="password" placeholder="••••••••" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-blue-500 transition" />
                      </div>
                   </div>
                </div>

                <div className="flex justify-end pt-4">
                   <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-600/20 transition-all transform active:scale-95">
                     Save Changes
                   </button>
                </div>
              </form>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default Profile;