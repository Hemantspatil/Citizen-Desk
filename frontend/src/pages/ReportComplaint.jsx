import { useState } from 'react';
import API from '../api';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const ReportComplaint = () => {
  const [form, setForm] = useState({ 
    category: 'Electricity', // Default
    ward: '',
    title: '', 
    address: '', 
    landmark: '', 
    description: '' 
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleImageUpload = async () => {
    if (!image) return "https://via.placeholder.com/300?text=No+Image"; 
    
    // REPLACE WITH YOUR CLOUDINARY DETAILS
    const data = new FormData();
    data.append("file", image);
    data.append("upload_preset", "citizen_upload"); 
    data.append("cloud_name", "dirdmh8oi"); 
    
    try {
      const res = await axios.post("https://api.cloudinary.com/v1_1/dirdmh8oi/image/upload", data);
      return res.data.url;
    } catch (err) {
      toast.error("Image upload failed. Submitting without image.");
      return "https://via.placeholder.com/300?text=Upload+Failed";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const imageUrl = await handleImageUpload();
    
    try {
      await API.post('/complaints', { 
        ...form, 
        imageUrl, 
        userId: user._id 
      });
      toast.success("Complaint Submitted Successfully!");
      navigate('/dashboard');
    } catch (err) {
      toast.error("Submission failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Shared Input Styles for Light Theme
  const inputClass = "w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all";
  const labelClass = "block text-sm font-semibold text-slate-700 mb-2";

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 font-sans">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-slate-200">
        
        {/* --- BACK BUTTON --- */}
        <button 
          onClick={() => navigate('/dashboard')} 
          className="mb-6 text-slate-500 hover:text-slate-800 flex items-center gap-2 transition font-medium text-sm group"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span> Back to Dashboard
        </button>

        <h2 className="text-3xl font-bold mb-8 text-slate-900 border-b border-slate-100 pb-4">Report an Issue</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Classification (Category & Ward) */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className={labelClass}>Department Category</label>
              <select 
                className={inputClass} 
                onChange={e => setForm({...form, category: e.target.value})}
                value={form.category}
              >
                <option value="Electricity">Electricity</option>
                <option value="Sanitation">Sanitation & Waste</option>
                <option value="Public Works">Public Works (Roads)</option>
                <option value="Drainage">Sewage & Drainage</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Ward Number / Zone</label>
              <input 
                className={inputClass} 
                placeholder="e.g. Ward 12, Zone B" 
                onChange={e => setForm({...form, ward: e.target.value})} 
                required 
              />
            </div>
          </div>

          {/* Section 2: Issue Summary */}
          <div>
            <label className={labelClass}>Issue Title</label>
            <input 
              className={inputClass} 
              placeholder="e.g. Broken Streetlight causing darkness" 
              onChange={e => setForm({...form, title: e.target.value})} 
              required 
            />
          </div>

          {/* Section 3: Location Details (Address) */}
          <div className="space-y-6">
            <div>
              <label className={labelClass}>Complaint Address</label>
              <input 
                className={inputClass} 
                placeholder="House No., Street Name, Colony" 
                onChange={e => setForm({...form, address: e.target.value})} 
                required 
              />
            </div>
            <div>
              <label className={labelClass}>Nearby Landmark</label>
              <input 
                className={inputClass} 
                placeholder="e.g. Near City Public School" 
                onChange={e => setForm({...form, landmark: e.target.value})} 
                required 
              />
            </div>
          </div>

          {/* Section 4: Detailed Description */}
          <div>
            <label className={labelClass}>Description</label>
            <textarea 
              className={inputClass} 
              rows="4" 
              placeholder="Describe the issue in detail..." 
              onChange={e => setForm({...form, description: e.target.value})} 
              required 
            />
          </div>
          
          {/* Section 5: Evidence */}
          <div>
            <label className={labelClass}>Upload Photo Evidence</label>
            <div className="relative">
              <input 
                type="file" 
                onChange={e => setImage(e.target.files[0])} 
                className="w-full text-sm text-slate-500 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 transition cursor-pointer bg-slate-50 border border-slate-300 rounded-lg" 
              />
            </div>
          </div>
          
          <button 
            disabled={loading} 
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-600/20 transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            {loading ? "Submitting Report..." : "Submit Complaint"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportComplaint;