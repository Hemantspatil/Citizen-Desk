import { useEffect, useState, useRef, useMemo } from 'react';
import API from '../api';
import axios from 'axios'; 
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

const WorkerDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null); // Controls the Modal
  
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  // Load Tasks
  useEffect(() => {
    const fetchData = async () => {
      try {
        const url = `/complaints?role=worker&userId=${user._id}&department=${user.department || ''}`;
        const { data } = await API.get(url);
        setComplaints(data);
      } catch (err) {
        toast.error("Failed to sync tasks.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  // Calculate Stats
  const stats = useMemo(() => {
    return {
      total: complaints.length,
      pending: complaints.filter(c => c.status === 'Assigned').length,
      active: complaints.filter(c => c.status === 'In Progress').length,
      completed: complaints.filter(c => c.status === 'Work Done' || c.status === 'Resolved').length
    };
  }, [complaints]);

  // --- ACTIONS ---

  // 1. Start Work Logic
  const handleStartWork = async () => {
    try {
      await API.put(`/complaints/${selectedTask._id}`, { status: 'In Progress' });
      toast.success("Work Started! Status updated.");
      setTimeout(() => window.location.reload(), 800);
    } catch (err) {
      toast.error("Failed to update status.");
    }
  };

  // 2. Upload Proof Logic
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const toastId = toast.loading("Uploading proof...");
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "citizen_upload"); 
    data.append("cloud_name", "dirdmh8oi"); 

    try {
      const res = await axios.post("https://api.cloudinary.com/v1_1/dirdmh8oi/image/upload", data);
      await API.put(`/complaints/${selectedTask._id}`, { 
        resolutionImageUrl: res.data.url, 
        status: 'Work Done' 
      });
      toast.update(toastId, { render: "Work Submitted!", type: "success", isLoading: false, autoClose: 2000 });
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      toast.update(toastId, { render: "Upload Failed.", type: "error", isLoading: false, autoClose: 3000 });
    } finally {
      setUploading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'Assigned': 'bg-blue-100 text-blue-700 border-blue-200',
      'In Progress': 'bg-purple-100 text-purple-700 border-purple-200',
      'Work Done': 'bg-orange-100 text-orange-700 border-orange-200',
      'Resolved': 'bg-emerald-100 text-emerald-700 border-emerald-200'
    };
    return styles[status] || 'bg-gray-100 text-gray-600';
  };

  if (loading) return <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-500">Loading Tasks...</div>;

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />

      {/* Header */}
      <div className="bg-white border-b border-slate-200 pt-8 pb-8 px-6 sticky top-0 z-20 shadow-sm">
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
              <p className="text-slate-500 text-sm">Worker: {user.name} ({user.department})</p>
            </div>
            <button onClick={() => { localStorage.clear(); navigate('/'); }} className="text-sm font-semibold text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg transition">Sign Out</button>
          </div>

          <div className="grid grid-cols-3 gap-4">
             <div className="bg-blue-50 p-3 rounded-xl border border-blue-100 text-center">
                <p className="text-2xl font-bold text-blue-600">{stats.pending}</p>
                <p className="text-[10px] uppercase font-bold text-blue-400 tracking-wider">New</p>
             </div>
             <div className="bg-purple-50 p-3 rounded-xl border border-purple-100 text-center">
                <p className="text-2xl font-bold text-purple-600">{stats.active}</p>
                <p className="text-[10px] uppercase font-bold text-purple-400 tracking-wider">Active</p>
             </div>
             <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-center">
                <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
                <p className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Done</p>
             </div>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="max-w-3xl mx-auto px-6 mt-6 space-y-4">
        {complaints.length > 0 ? (
          complaints.map((c) => (
            <motion.div 
              key={c._id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedTask(c)}
              className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-4 cursor-pointer hover:border-blue-300 transition-colors"
            >
              {/* Row 1: Image & Header */}
              <div className="flex gap-4">
                <div className="w-20 h-20 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                  <img 
                    src={c.imageUrl || "https://via.placeholder.com/150"} 
                    className="w-full h-full object-cover" 
                    alt="Issue" 
                    onError={(e) => e.target.src = "https://via.placeholder.com/150?text=No+Img"}
                  />
                  {c.status === 'Assigned' && <div className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></div>}
                </div>

                <div className="flex-1 min-w-0">
                   <div className="flex justify-between items-start">
                      <h3 className="font-bold text-slate-900 truncate">{c.title}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusBadge(c.status)}`}>
                        {c.status}
                      </span>
                   </div>
                   
                   <div className="flex items-center gap-2 mt-1 text-xs text-slate-400">
                      <span>📍 {c.ward}</span>
                      {c.assignedBy && (
                         <span className="ml-auto text-blue-600 font-semibold bg-blue-50 px-1.5 py-0.5 rounded">
                           By: {c.assignedBy.name}
                         </span>
                      )}
                   </div>
                </div>
              </div>

              {/* Row 2: Description Preview (ADDED THIS) */}
              <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                 <p className="text-xs font-bold text-slate-400 mb-1">Description:</p>
                 <p className="text-sm text-slate-700 line-clamp-2 leading-snug">
                   {c.description}
                 </p>
              </div>

            </motion.div>
          ))
        ) : (
          <div className="text-center py-20 text-slate-400">No tasks assigned.</div>
        )}
      </div>

      {/* Task Modal */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedTask(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            
            <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden relative z-10 max-h-[90vh] overflow-y-auto">
              
              {/* Header Image */}
              <div className="h-56 bg-slate-200 relative">
                <img src={selectedTask.imageUrl} className="w-full h-full object-cover" />
                <button onClick={() => setSelectedTask(null)} className="absolute top-4 right-4 bg-black/50 text-white w-8 h-8 rounded-full flex items-center justify-center">✕</button>
                <div className="absolute bottom-4 left-4">
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold shadow-sm border ${getStatusBadge(selectedTask.status)}`}>
                    {selectedTask.status}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">{selectedTask.title}</h2>
                  
                  {/* ASSIGNED BY INFO */}
                  {selectedTask.assignedBy && (
                    <div className="flex items-center gap-2 mb-4 text-xs font-medium text-blue-800 bg-blue-50 p-2 rounded-lg border border-blue-100 w-fit">
                      <span className="font-bold">👮 Assigned By:</span> {selectedTask.assignedBy.name}
                    </div>
                  )}

                  {/* FULL DESCRIPTION (Prominently displayed) */}
                  <div>
                    <h3 className="text-xs uppercase font-bold text-slate-400 mb-1">📝 Description</h3>
                    <p className="text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed text-sm">
                      {selectedTask.description}
                    </p>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                   <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Citizen</p>
                      <p className="font-semibold text-slate-800 truncate">{selectedTask.userId?.name || "Citizen"}</p>
                      <p className="text-xs text-slate-500">{selectedTask.userId?.phone || ""}</p>
                   </div>
                   <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-[10px] uppercase font-bold text-slate-400">Date</p>
                      <p className="font-semibold text-slate-800">{new Date(selectedTask.createdAt).toLocaleDateString()}</p>
                   </div>
                </div>

                <div className="p-4 border border-blue-100 bg-blue-50/50 rounded-xl">
                   <h4 className="font-bold text-slate-900 text-sm mb-1">📍 Location Details</h4>
                   <p className="text-sm text-slate-600">{selectedTask.address}</p>
                   <p className="text-xs text-slate-500 mt-1">Ward: {selectedTask.ward} • Landmark: {selectedTask.landmark}</p>
                   <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedTask.address + " " + selectedTask.ward)}`} target="_blank" rel="noreferrer" className="inline-block text-blue-600 text-xs font-bold mt-3 hover:underline">OPEN IN MAPS →</a>
                </div>

                {/* --- WORKER ACTIONS --- */}
                <div className="pt-4 border-t border-slate-100">
                   
                   {/* 1. START WORK (If Assigned) */}
                   {selectedTask.status === 'Assigned' && (
                      <button 
                        onClick={handleStartWork}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2"
                      >
                        🚀 Start Work
                      </button>
                   )}

                   {/* 2. UPLOAD PROOF (If In Progress) */}
                   {selectedTask.status === 'In Progress' && (
                      <button 
                        onClick={() => fileInputRef.current.click()}
                        disabled={uploading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2"
                      >
                        {uploading ? <span className="animate-pulse">Uploading...</span> : <><span>📸</span> Upload Proof & Complete</>}
                      </button>
                   )}

                   {/* 3. COMPLETED STATE */}
                   {(selectedTask.status === 'Work Done' || selectedTask.status === 'Resolved') && (
                      <div className="text-center p-4 bg-green-50 text-green-700 rounded-xl border border-green-100 font-bold">
                        🎉 Work Submitted!
                      </div>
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

export default WorkerDashboard;