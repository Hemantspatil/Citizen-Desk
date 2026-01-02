import { useState } from 'react';
import API from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Register = () => {
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    phone: '',    // New Field
    address: '',  // New Field
    password: '', 
    role: 'citizen', 
    department: 'Electricity' 
  });
  
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/auth/register', formData);
      toast.success("Account created! Please login.");
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  // Shared Styles
  const inputClass = "w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none placeholder-slate-400 transition-all";
  const labelClass = "block text-sm font-semibold text-slate-700 mb-1";

  return (
    <div className="min-h-[90vh] flex items-center justify-center bg-slate-50 px-4 py-10 font-sans">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Create Account</h2>
          <p className="text-slate-500 text-sm mt-1">Join Citizen Desk to report & resolve issues.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Section 1: Personal Info */}
          <div>
            <label className={labelClass}>Full Name</label>
            <input 
              className={inputClass} 
              placeholder="e.g. John Doe" 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
              required 
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
               <label className={labelClass}>Email Address</label>
               <input 
                 className={inputClass} 
                 type="email" 
                 placeholder="name@email.com" 
                 onChange={(e) => setFormData({...formData, email: e.target.value})} 
                 required 
               />
            </div>
            <div>
               <label className={labelClass}>Phone Number</label>
               <input 
                 className={inputClass} 
                 type="tel" 
                 placeholder="+91 98765 43210" 
                 onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                 required 
               />
            </div>
          </div>

          {/* Section 2: Address */}
          <div>
             <label className={labelClass}>Residential Address</label>
             <input 
               className={inputClass} 
               placeholder="House No., Street, City" 
               onChange={(e) => setFormData({...formData, address: e.target.value})} 
               required 
             />
          </div>

          {/* Section 3: Security & Role */}
          <div>
            <label className={labelClass}>Password</label>
            <input 
              className={inputClass} 
              type="password" 
              placeholder="••••••••" 
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
              required 
            />
          </div>
          
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="mb-4">
              <label className={labelClass}>Select Role</label>
              <select 
                className={inputClass}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                value={formData.role}
              >
                <option value="citizen">Citizen</option>
                <option value="officer">Department Officer</option>
                <option value="worker">Local Worker</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {/* Conditional Department Selection */}
            {(formData.role === 'officer' || formData.role === 'worker') && (
              <div className="animate-fade-in-down">
                <label className={labelClass}>Select Department</label>
                <select 
                  className={inputClass}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  value={formData.department}
                >
                  <option value="Electricity">Electricity</option>
                  <option value="Sanitation">Sanitation & Waste</option>
                  <option value="Public Works">Public Works (Roads)</option>
                  <option value="Drainage">Sewage & Drainage</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            )}
          </div>
          
          <button className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-slate-900/20 transform active:scale-[0.98]">
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account? <Link to="/login" className="text-emerald-600 font-bold hover:underline">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;