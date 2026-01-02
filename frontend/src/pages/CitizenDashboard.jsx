import { useEffect, useState, useMemo, useRef } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

const CitizenDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All'); 
  const [searchTerm, setSearchTerm] = useState('');
  
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();
  const listRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await API.get(`/complaints?role=citizen&userId=${user._id}`);
        setComplaints(data);
      } catch (err) {
        toast.error("Failed to sync data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user._id]);

  const stats = useMemo(() => {
    const total = complaints.length;
    const resolved = complaints.filter(c => c.status === 'Resolved').length;
    const pending = total - resolved;
    return { total, resolved, pending };
  }, [complaints]);

  const filteredComplaints = complaints.filter(c => {
    const matchesFilter = filter === 'All' || 
                          (filter === 'Resolved' && c.status === 'Resolved') ||
                          (filter === 'Pending' && c.status !== 'Resolved');
    
    const titleMatch = c.title?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const catMatch = c.category?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    return matchesFilter && (titleMatch || catMatch);
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Assigned': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Work Done': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Resolved': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const handleScrollToReports = (filterType) => {
    setFilter(filterType);
    listRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // --- ANIMATION VARIANTS ---
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  };

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-medium">Loading Dashboard...</div>;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-20">
      
      {/* --- HEADER --- */}
      {/* <div className="bg-white border-b border-slate-200 py-5 px-6 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-md">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <h1 className="text-lg font-bold text-slate-800">Hello, {user.name}</h1>
           </div>
           <button onClick={() => { localStorage.clear(); navigate('/'); }} className="text-sm font-medium text-slate-500 hover:text-slate-800 transition">
             Sign Out
           </button>
        </div>
      </div> */}

      <div className="max-w-7xl mx-auto px-6 mt-12">
        
        {/* --- ACTION CENTER --- */}
        <div className="text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">How can we help you today?</h2>
            <p className="text-slate-500 text-lg">Select an option below to get started.</p>
          </motion.div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-3 gap-6 mt-12 max-w-6xl mx-auto"
          >
            
            {/* CARD 1: Lodge Complaint (BLUE HOVER) */}
            <motion.div 
              variants={cardVariants}
              whileHover={{ y: -8, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}
              className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center text-center transition-all duration-300 hover:border-blue-500 hover:ring-4 hover:ring-blue-50"
            >
              <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 text-2xl shadow-inner text-blue-600">
                📸
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Lodge Complaint</h3>
              <p className="text-slate-500 text-sm mb-8 leading-relaxed px-4">
                Spot a pothole or broken light? <br/> Report it in 3 simple steps.
              </p>
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/report')}
                className="bg-slate-900 hover:bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-slate-900/20 hover:shadow-blue-600/20 transition-all w-full"
              >
                Report Now
              </motion.button>
            </motion.div>

            {/* CARD 2: Track Complaint (AMBER HOVER) */}
            <motion.div 
              variants={cardVariants}
              whileHover={{ y: -8, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}
              className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center text-center transition-all duration-300 hover:border-amber-500 hover:ring-4 hover:ring-amber-50"
            >
              <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mb-6 text-2xl shadow-inner text-amber-600">
                🔍
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Track Status</h3>
              <p className="text-slate-500 text-sm mb-8 leading-relaxed px-4">
                Check the real-time progress of <br/> your submitted issues.
              </p>
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={() => handleScrollToReports('Pending')}
                className="bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-700 border border-slate-300 hover:border-amber-300 px-8 py-3 rounded-xl font-semibold transition-all w-full"
              >
                Check Status
              </motion.button>
            </motion.div>

            {/* CARD 3: Community (EMERALD HOVER) */}
            <motion.div 
              variants={cardVariants}
              whileHover={{ y: -8, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}
              className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center text-center transition-all duration-300 relative overflow-hidden hover:border-emerald-500 hover:ring-4 hover:ring-emerald-50"
            >
              <div className="absolute top-4 right-4 bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded-md tracking-wide">
                LIVE
              </div>
              
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 text-2xl shadow-inner text-emerald-600">
                🤝
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Community Impact</h3>
              <p className="text-slate-500 text-sm mb-8 leading-relaxed px-4">
                See resolved issues and positive <br/> impact in your neighborhood.
              </p>
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={() => handleScrollToReports('Resolved')}
                className="bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-300 hover:border-emerald-300 px-8 py-3 rounded-xl font-semibold transition-all w-full"
              >
                Explore
              </motion.button>
            </motion.div>

          </motion.div>
        </div>

        {/* --- DETAILED LIST SECTION --- */}
        <div ref={listRef} className="pt-12 border-t border-slate-200">
          
          <div className="flex items-center justify-between mb-8">
             <h3 className="text-2xl font-bold text-slate-800 tracking-tight">Your Reports</h3>
             
             {/* Stats Inline */}
             <div className="hidden md:flex gap-3">
                <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                   <span className="text-slate-500 text-xs uppercase font-bold">Total</span>
                   <span className="text-slate-800 font-bold">{stats.total}</span>
                </div>
                <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                   <span className="text-slate-500 text-xs uppercase font-bold">Pending</span>
                   <span className="text-amber-600 font-bold">{stats.pending}</span>
                </div>
                <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                   <span className="text-slate-500 text-xs uppercase font-bold">Fixed</span>
                   <span className="text-emerald-600 font-bold">{stats.resolved}</span>
                </div>
             </div>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            
            {/* Main List */}
            <div className="lg:col-span-3 space-y-4">
              
              {/* Filter Tabs */}
              <div className="flex gap-2 mb-6">
                {['All', 'Pending', 'Resolved'].map(tab => (
                  <button 
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all border ${
                      filter === tab 
                      ? 'bg-slate-800 text-white border-slate-800 shadow-md' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <AnimatePresence>
                {filteredComplaints.length > 0 ? (
                  filteredComplaints.map((c) => (
                    <motion.div 
                      key={c._id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-400 hover:ring-2 hover:ring-blue-50 transition-all flex flex-col md:flex-row gap-6 shadow-sm hover:shadow-md group"
                    >
                      {/* Image */}
                      <div className="w-full md:w-48 h-32 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                         <img 
                            src={c.imageUrl || "https://via.placeholder.com/300?text=No+Image"} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                            alt="Issue" 
                         />
                         <div className="absolute top-2 left-2 md:hidden">
                            <span className={`px-2 py-1 rounded text-[10px] font-bold border ${getStatusColor(c.status)} shadow-sm`}>
                              {c.status}
                            </span>
                         </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start">
                             <h3 className="text-lg font-bold text-slate-800 mb-1">{c.title}</h3>
                             <span className={`hidden md:inline-block px-3 py-1 rounded-md text-xs font-bold border ${getStatusColor(c.status)}`}>
                                {c.status}
                             </span>
                          </div>
                          <div className="flex gap-3 text-xs text-slate-500 mb-3 items-center">
                              <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">{c.category}</span>
                              <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                              <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-slate-600 text-sm line-clamp-2">{c.description}</p>
                        </div>
                        
                        <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-50">
                           <div className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                             📍 {c.ward}
                           </div>
                           <motion.button 
                             whileHover={{ x: 5 }}
                             onClick={() => navigate(`/track/${c._id}`)}
                             className="text-blue-600 hover:text-blue-800 text-sm font-bold flex items-center gap-1"
                           >
                             Track Progress <span className="text-lg leading-none">→</span>
                           </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
                    <div className="text-4xl mb-4">📂</div>
                    <p className="text-slate-500 text-lg font-medium">No reports found.</p>
                    <p className="text-slate-400 text-sm mb-4">Try changing your filters.</p>
                    <button onClick={() => setFilter('All')} className="text-blue-600 font-bold hover:underline">View All Reports</button>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Sidebar (Announcements) */}
            <div className="hidden lg:block space-y-6">
               <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm sticky top-24">
                 <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                    <span className="text-xl">📢</span>
                    <h3 className="font-bold text-slate-800">Local Updates</h3>
                 </div>
                 
                 <div className="space-y-4">
                    <div className="pb-3 border-b border-slate-50">
                       <p className="text-sm font-bold text-slate-800">Road Maintenance</p>
                       <p className="text-xs text-slate-500 mt-1">Scheduled for West Ward tomorrow. Expect delays.</p>
                    </div>
                    <div className="pb-3 border-b border-slate-50">
                       <p className="text-sm font-bold text-slate-800">New Waste Bins</p>
                       <p className="text-xs text-slate-500 mt-1">Installed in Central Park area.</p>
                    </div>
                 </div>
                 
                 <div className="mt-6 bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <p className="text-slate-700 text-xs font-bold mb-1">💡 Pro Tip</p>
                    <p className="text-slate-500 text-xs leading-relaxed">Adding a clear landmark to your report speeds up the resolution by 30%!</p>
                 </div>
               </div>
            </div>

          </div>
        </div>

      </div>
      
      {/* Simple Footer */}
      <div className="text-center mt-20 text-slate-400 text-xs font-medium">
         © 2025 Citizen Desk. Built for a better community.
      </div>
    </div>
  );
};

export default CitizenDashboard;