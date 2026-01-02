import { useEffect, useState, useMemo } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

const OfficerDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTask, setSelectedTask] = useState(null); // Controls the Modal
  
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  // Load Officer Data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const url = `/complaints?role=officer&userId=${user._id}&department=${user.department || ''}`;
        const { data } = await API.get(url);
        setComplaints(data);

        const workerRes = await API.get(`/complaints/workers?department=${user.department}`);
        setWorkers(workerRes.data);
      } catch (err) {
        toast.error("Failed to load dashboard.");
      }
    };
    fetchData();
  }, [user]);

  // Filter Logic
  const filteredComplaints = useMemo(() => {
    return complaints.filter(c => 
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.ward.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.userId?.name || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [complaints, searchTerm]);

  // Stats Logic
  const stats = useMemo(() => {
    return {
      total: complaints.length,
      pending: complaints.filter(c => c.status === 'Pending').length,
      inProgress: complaints.filter(c => c.status === 'Assigned' || c.status === 'In Progress').length,
      review: complaints.filter(c => c.status === 'Work Done').length,
      resolved: complaints.filter(c => c.status === 'Resolved').length
    };
  }, [complaints]);

  // --- ACTIONS ---

  const handleAssign = async (complaintId, workerId) => {
    if (!workerId) return toast.warning("Please select a worker first!");
    try {
      await API.put(`/complaints/${complaintId}`, { 
        assignedTo: workerId, 
        assignedBy: user._id, 
        status: 'Assigned' 
      });
      toast.success("Worker assigned successfully!");
      setTimeout(() => window.location.reload(), 1000); 
    } catch (err) { toast.error("Assignment Failed"); }
  };

  const handleVerify = async (complaintId) => {
    try {
      await API.put(`/complaints/${complaintId}`, { status: 'Resolved' });
      toast.success("Ticket Closed & Verified!");
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) { toast.error("Verification Failed"); }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'Pending': 'bg-red-50 text-red-600 border-red-100',
      'Assigned': 'bg-blue-50 text-blue-600 border-blue-100',
      'In Progress': 'bg-purple-50 text-purple-600 border-purple-100',
      'Work Done': 'bg-orange-50 text-orange-600 border-orange-100',
      'Resolved': 'bg-emerald-50 text-emerald-600 border-emerald-100'
    };
    return styles[status] || 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      
      {/* Officer Header */}
      <div className="bg-white border-b border-slate-200 pt-8 pb-12 px-6 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Department Control</h1>
              <p className="text-slate-500 text-sm">Officer Panel: <span className="font-semibold text-blue-600">{user.department}</span></p>
            </div>
            
            <div className="flex gap-4">
              {/* Search Bar */}
              <input 
                type="text" 
                placeholder="Search by ID, Ward or Name..." 
                className="hidden md:block px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-64"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button onClick={() => { localStorage.clear(); navigate('/'); }} className="text-sm font-semibold text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg transition">
                Sign Out
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <input 
            type="text" 
            placeholder="Search tasks..." 
            className="md:hidden w-full mb-6 px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-xs font-bold text-slate-400 uppercase">Total</p>
                <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
             </div>
             <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                <p className="text-xs font-bold text-red-400 uppercase">Unassigned</p>
                <p className="text-2xl font-bold text-red-600">{stats.pending}</p>
             </div>
             <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                <p className="text-xs font-bold text-purple-400 uppercase">Active Work</p>
                <p className="text-2xl font-bold text-purple-600">{stats.inProgress}</p>
             </div>
             <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                <p className="text-xs font-bold text-orange-400 uppercase">To Verify</p>
                <p className="text-2xl font-bold text-orange-600">{stats.review}</p>
             </div>
          </div>
        </div>
      </div>

      {/* Complaints List */}
      <div className="max-w-7xl mx-auto px-6 mt-8">
        <h2 className="text-lg font-bold text-slate-700 mb-4">Complaint Feed</h2>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredComplaints.length > 0 ? (
            filteredComplaints.map((c) => (
              <motion.div 
                layoutId={c._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedTask(c)}
                key={c._id} 
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
              >
                {/* Image Section */}
                <div className="h-48 bg-slate-100 relative overflow-hidden">
                  <img 
                    src={c.imageUrl || "https://via.placeholder.com/400?text=No+Image"} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                    alt="Complaint"
                    onError={(e) => { e.target.src = "https://via.placeholder.com/400?text=Image+Error"; }}
                  />
                  <div className="absolute top-3 right-3">
                    <span className={`px-3 py-1 rounded-full text-[10px] uppercase font-bold border ${getStatusBadge(c.status)}`}>
                      {c.status}
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-5">
                  <h3 className="font-bold text-lg text-slate-800 mb-1 truncate">{c.title}</h3>
                  <div className="text-xs text-slate-500 mb-3 flex justify-between">
                      <span>📍 {c.ward}</span>
                      <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                  
                  <p className="text-slate-600 text-sm mb-4 line-clamp-2 bg-slate-50 p-2 rounded border border-slate-100">
                    {c.description}
                  </p>

                  <div className="flex items-center justify-between text-xs font-medium text-blue-600">
                     <span>Click to view details →</span>
                     {c.assignedTo && <span className="bg-blue-50 px-2 py-1 rounded">Worker Assigned</span>}
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
             <div className="col-span-full py-20 text-center text-slate-400 bg-white rounded-xl border border-dashed border-slate-200">
                No complaints found matching "{searchTerm}".
             </div>
          )}
        </div>
      </div>

      {/* --- DETAILED MODAL --- */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedTask(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            
            <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden relative z-10 max-h-[90vh] overflow-y-auto flex flex-col md:flex-row">
              
              {/* Close Button Mobile */}
              <button onClick={() => setSelectedTask(null)} className="absolute top-4 right-4 md:hidden bg-black/50 text-white w-8 h-8 rounded-full flex items-center justify-center z-20">✕</button>

              {/* LEFT SIDE: VISUALS */}
              <div className="w-full md:w-1/2 bg-slate-100 p-4 flex flex-col gap-4 overflow-y-auto">
                 
                 {/* Before Image */}
                 <div className="rounded-xl overflow-hidden shadow-sm relative group">
                    <span className="absolute top-2 left-2 bg-black/70 text-white text-[10px] font-bold px-2 py-1 rounded">BEFORE</span>
                    <img src={selectedTask.imageUrl} className="w-full h-auto object-cover" alt="Before" />
                 </div>

                 {/* After Image (If exists) */}
                 {selectedTask.resolutionImageUrl ? (
                    <div className="rounded-xl overflow-hidden shadow-sm relative group border-4 border-emerald-400">
                      <span className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded">AFTER (Proof)</span>
                      <img src={selectedTask.resolutionImageUrl} className="w-full h-auto object-cover" alt="After" />
                    </div>
                 ) : (
                    <div className="h-32 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-sm bg-slate-50">
                       No Resolution Proof Yet
                    </div>
                 )}
              </div>

              {/* RIGHT SIDE: DETAILS & ACTIONS */}
              <div className="w-full md:w-1/2 p-8 flex flex-col">
                 <div className="flex justify-between items-start mb-4">
                    <h2 className="text-2xl font-bold text-slate-900">{selectedTask.title}</h2>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(selectedTask.status)}`}>
                      {selectedTask.status}
                    </span>
                 </div>

                 {/* Info Tabs */}
                 <div className="space-y-6 flex-1">
                    
                    {/* Description */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                       <h4 className="text-xs font-bold text-slate-400 uppercase mb-1">Issue Description</h4>
                       <p className="text-sm text-slate-700 leading-relaxed">{selectedTask.description}</p>
                    </div>

                    {/* Citizen Info */}
                    <div className="flex gap-4">
                       <div className="flex-1 p-3 border border-slate-100 rounded-xl">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Reported By</p>
                          <p className="font-semibold text-slate-800">{selectedTask.userId?.name}</p>
                          <p className="text-xs text-blue-600">📞 {selectedTask.userId?.phone || "N/A"}</p>
                       </div>
                       <div className="flex-1 p-3 border border-slate-100 rounded-xl">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Location</p>
                          <p className="font-semibold text-slate-800 truncate" title={selectedTask.address}>{selectedTask.ward}</p>
                          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedTask.address)}`} target="_blank" rel="noreferrer" className="text-xs text-blue-600 underline">View Map</a>
                       </div>
                    </div>

                    {/* Worker Assignment Section */}
                    <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-xl">
                       <h4 className="text-xs font-bold text-blue-800 uppercase mb-2">Worker Assignment</h4>
                       
                       <div className="flex gap-2">
                          <select 
                            id={`modal-worker-select`} 
                            className="flex-1 bg-white text-slate-700 text-sm border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                            defaultValue={selectedTask.assignedTo || ""}
                          >
                            <option value="">Select Worker</option>
                            {workers.map(w => <option key={w._id} value={w._id}>{w.name}</option>)}
                          </select>
                          
                          <button 
                            onClick={() => {
                               const wId = document.getElementById('modal-worker-select').value;
                               handleAssign(selectedTask._id, wId);
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-bold transition"
                          >
                            {selectedTask.assignedTo ? 'Re-Assign' : 'Assign'}
                          </button>
                       </div>
                    </div>
                 </div>

                 {/* Footer Actions */}
                 <div className="pt-6 mt-6 border-t border-slate-100">
                    {selectedTask.status === 'Work Done' ? (
                       <button 
                         onClick={() => handleVerify(selectedTask._id)}
                         className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-2"
                       >
                         <span>✅</span> Verify & Close Complaint
                       </button>
                    ) : (
                       <button onClick={() => setSelectedTask(null)} className="w-full py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition">
                         Close Details
                       </button>
                    )}
                 </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OfficerDashboard;