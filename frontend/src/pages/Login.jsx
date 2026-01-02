import { useState } from 'react';
import API from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      toast.success(`Welcome back, ${data.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#0B1120] px-4">
      <div className="bg-[#1E293B] p-8 rounded-2xl shadow-xl border border-slate-700 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-2 text-white">Welcome Back</h2>
        <p className="text-slate-400 mb-6">Enter your credentials to access the portal.</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <input 
            className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-emerald-500 outline-none placeholder-slate-500" 
            type="email" 
            placeholder="name@example.com" 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
          <input 
            className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-emerald-500 outline-none placeholder-slate-500" 
            type="password" 
            placeholder="••••••••" 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition shadow-lg">
            Sign In
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">
          New here? <Link to="/register" className="text-emerald-400 font-bold hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;