import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const TrackComplaint = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        // Fetch Complaint Details
        const { data } = await API.get(`/complaints?complaintId=${id}`); 
        // Note: You might need to update backend to fetch single by ID, 
        // or filter the array here if your backend returns an array.
        // For now, assuming we filter client-side if API returns array:
        const found = Array.isArray(data) ? data.find(c => c._id === id) : data;
        setComplaint(found);
      } catch (err) {
        toast.error("Failed to load tracking details");
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) return <div className="min-h-screen bg-[#0B1120] text-white flex items-center justify-center">Loading Status...</div>;
  if (!complaint) return <div className="min-h-screen bg-[#0B1120] text-white flex items-center justify-center">Complaint Not Found</div>;

  // --- PROGRESS BAR LOGIC ---
  const steps = [
    { label: "Complaint Received", date: new Date(complaint.createdAt).toLocaleDateString() },
    { label: "Reviewed by Officer", sub: "Department Accepted" }, // Simulated step
    { label: "Assigned to Worker", sub: "Local Authority" },
    { label: "Work in Progress", sub: "Resolution Underway" },
    { label: "Resolved", sub: "Verified & Closed" }
  ];

  // Determine current step index based on Backend Status
  let currentStep = 0;
  if (complaint.status === 'Pending') currentStep = 1; // Received & Reviewed
  if (complaint.status === 'Assigned') currentStep = 3; // Assigned & In Progress
  if (complaint.status === 'Work Done') currentStep = 3; // Still In Progress/Waiting Verification
  if (complaint.status === 'Resolved') currentStep = 5; // Done

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-300 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        
        {/* Back Button */}
        <button onClick={() => navigate(-1)} className="mb-6 text-slate-400 hover:text-white flex items-center gap-2 transition">
          ← Back to Dashboard
        </button>

        {/* Card */}
        <div className="bg-[#1E293B] rounded-2xl border border-slate-700 p-8 shadow-2xl relative overflow-hidden">
          
          {/* Header */}
          <div className="flex justify-between items-start mb-10 border-b border-slate-700 pb-6">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">Tracking ID: #{complaint._id.slice(-6).toUpperCase()}</h1>
              <p className="text-emerald-400 font-medium">{complaint.category} Department</p>
            </div>
             <div className={`px-4 py-2 rounded-full text-sm font-bold border ${
                complaint.status === 'Resolved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
             }`}>
                {complaint.status}
             </div>
          </div>

          {/* --- PROGRESS BAR --- */}
          <div className="relative mb-12">
            {/* Vertical Line for Mobile / Horizontal for Desktop */}
            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-slate-700 md:hidden"></div>
            
            <div className="flex flex-col md:flex-row justify-between relative">
               {/* Connecting Line (Desktop) */}
               <div className="hidden md:block absolute top-4 left-0 w-full h-1 bg-slate-700 -z-0"></div>
               <div 
                 className="hidden md:block absolute top-4 left-0 h-1 bg-emerald-500 transition-all duration-1000 -z-0"
                 style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
               ></div>

               {steps.map((step, idx) => {
                 const isCompleted = idx < currentStep;
                 const isCurrent = idx === currentStep;

                 return (
                   <motion.div 
                     key={idx}
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: idx * 0.1 }}
                     className="flex md:flex-col items-center gap-4 md:gap-2 relative z-10 mb-8 md:mb-0"
                   >
                     {/* Circle Indicator */}
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-500 ${
                       isCompleted || isCurrent 
                         ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]' 
                         : 'bg-[#0B1120] border-slate-600 text-slate-500'
                     }`}>
                       {isCompleted ? '✓' : idx + 1}
                     </div>

                     {/* Text */}
                     <div className="md:text-center text-left">
                       <p className={`text-sm font-bold ${isCompleted || isCurrent ? 'text-white' : 'text-slate-500'}`}>
                         {step.label}
                       </p>
                       {step.sub && <p className="text-xs text-slate-500">{step.sub}</p>}
                       {step.date && idx === 0 && <p className="text-xs text-emerald-400 mt-1">{step.date}</p>}
                     </div>
                   </motion.div>
                 );
               })}
            </div>
          </div>

          {/* Details Section */}
          <div className="grid md:grid-cols-2 gap-8 bg-[#0B1120] p-6 rounded-xl border border-slate-700">
            <div>
              <h3 className="text-slate-400 text-sm mb-1">Issue Title</h3>
              <p className="text-white font-medium text-lg">{complaint.title}</p>
              
              <h3 className="text-slate-400 text-sm mt-4 mb-1">Description</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{complaint.description}</p>
            </div>
            
            <div className="space-y-4">
              <div>
                 <h3 className="text-slate-400 text-sm mb-1">Location</h3>
                 <p className="text-white">{complaint.ward}, {complaint.landmark}</p>
              </div>
              
              {/* Show Assigned Officer/Worker if Available (You need to populate this in backend to show names) */}
              {complaint.assignedTo && (
                 <div>
                    <h3 className="text-slate-400 text-sm mb-1">Assigned Authority</h3>
                    <p className="text-emerald-400 font-bold">Local Worker ID: {complaint.assignedTo}</p>
                 </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TrackComplaint;