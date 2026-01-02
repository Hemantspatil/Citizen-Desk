import { useEffect, useState, useMemo } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]); // Store Users
  const [showUserModal, setShowUserModal] = useState(false); // Modal Toggle
  
  // Form State for Adding New User
  const [newUser, setNewUser] = useState({
    name: '', email: '', password: '', phone: '', address: '', role: 'worker', department: 'Electricity'
  });

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  // --- INITIAL DATA LOADING ---
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: complaintData } = await API.get('/complaints');
      setComplaints(complaintData);
    } catch (err) {
      toast.error("Failed to load Data");
    }
  };

  // Fetch Users only when modal opens to save resources
  const fetchUsers = async () => {
    try {
      const { data } = await API.get('/auth/users');
      setUsers(data);
    } catch (err) {
      toast.error("Failed to load users");
    }
  };

  // --- USER MANAGEMENT ACTIONS ---

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await API.post('/auth/register', newUser);
      toast.success("User added successfully!");
      fetchUsers(); // Refresh list
      setNewUser({ name: '', email: '', password: '', phone: '', address: '', role: 'worker', department: 'Electricity' }); // Reset form
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add user");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure? This user will be permanently deleted.")) return;
    try {
      await API.delete(`/auth/users/${userId}`);
      setUsers(users.filter(u => u._id !== userId));
      toast.success("User deleted");
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  const handleDeleteComplaint = async (id) => {
    if(!window.confirm("Delete this complaint permanently?")) return;
    try {
        await API.delete(`/complaints/${id}`);
        setComplaints(complaints.filter(c => c._id !== id));
        toast.success("Complaint deleted");
    } catch(err) { toast.error("Delete failed"); }
  };

  // --- ANALYTICS LOGIC ---
  const stats = useMemo(() => {
    const total = complaints.length;
    const resolved = complaints.filter(c => c.status === 'Resolved').length;
    const pending = complaints.filter(c => c.status === 'Pending').length;
    const rate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    return { total, resolved, pending, rate };
  }, [complaints]);

  const departmentData = useMemo(() => {
    const counts = {};
    complaints.forEach(c => { counts[c.category] = (counts[c.category] || 0) + 1; });
    return Object.keys(counts).map(key => ({ name: key, value: counts[key] }));
  }, [complaints]);

  const statusData = useMemo(() => {
     const statuses = ['Pending', 'Assigned', 'In Progress', 'Work Done', 'Resolved'];
     return statuses.map(status => ({
        name: status,
        count: complaints.filter(c => c.status === status).length
     }));
  }, [complaints]);

  return (
    <div className="min-h-screen bg-slate-100 font-sans pb-20">
      
      {/* --- HEADER --- */}
      <div className="bg-slate-900 text-white p-6 sticky top-0 z-40 shadow-xl">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Admin Command Center</h1>
              <p className="text-slate-400 text-sm">System Overview & Analytics</p>
            </div>
            <div className="flex gap-4 items-center">
                <span className="bg-slate-800 px-3 py-1 rounded text-xs border border-slate-700 hidden md:block">Administrator: {user.name}</span>
                <button onClick={() => { localStorage.clear(); navigate('/'); }} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm font-bold transition">
                   Logout
                </button>
            </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        
        {/* 1. KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Reports</p>
                <h2 className="text-4xl font-bold text-slate-800 mt-2">{stats.total}</h2>
                <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-blue-500 w-full"></div></div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resolution Rate</p>
                <h2 className="text-4xl font-bold text-emerald-600 mt-2">{stats.rate}%</h2>
                <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: `${stats.rate}%` }}></div></div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Issues</p>
                <h2 className="text-4xl font-bold text-red-500 mt-2">{stats.pending}</h2>
                <p className="text-xs text-red-400 mt-1">Requires attention</p>
            </div>
            
            {/* MANAGE USERS BUTTON */}
            <button 
                onClick={() => { setShowUserModal(true); fetchUsers(); }}
                className="bg-slate-800 text-white p-6 rounded-2xl shadow-lg flex flex-col justify-center items-center cursor-pointer hover:bg-slate-700 transition active:scale-95"
            >
                <span className="text-4xl mb-2">👥</span>
                <span className="font-bold">Manage Users</span>
                <span className="text-xs text-slate-400">Add Officers / Workers</span>
            </button>
        </div>

        {/* 2. CHARTS SECTION */}
        <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-96">
                <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-2">Complaints by Department</h3>
                <ResponsiveContainer width="100%" height="85%">
                    <PieChart>
                        <Pie data={departmentData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} fill="#8884d8" paddingAngle={5} dataKey="value">
                            {departmentData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                        </Pie>
                        <RechartsTooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-96">
                <h3 className="text-lg font-bold text-slate-800 mb-6 border-b border-slate-100 pb-2">Status Overview</h3>
                <ResponsiveContainer width="100%" height="85%">
                    <BarChart data={statusData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{fontSize: 12}} />
                        <YAxis />
                        <RechartsTooltip cursor={{fill: '#f8fafc'}} />
                        <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* 3. RECENT ACTIVITY TABLE */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100"><h3 className="text-lg font-bold text-slate-800">Recent Complaints (Global)</h3></div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs">
                        <tr>
                            <th className="px-6 py-4">Title</th>
                            <th className="px-6 py-4">Department</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {complaints.slice(0, 10).map((c) => (
                            <tr key={c._id} className="hover:bg-slate-50 transition">
                                <td className="px-6 py-4 font-medium text-slate-800">{c.title}</td>
                                <td className="px-6 py-4">{c.category}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold border ${c.status === 'Resolved' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-blue-50 text-blue-600 border-blue-200'}`}>
                                        {c.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => handleDeleteComplaint(c._id)} className="text-red-500 hover:text-red-700 font-bold text-xs border border-red-200 px-3 py-1 rounded hover:bg-red-50">
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

      </div>

      {/* --- USER MANAGEMENT MODAL --- */}
      <AnimatePresence>
        {showUserModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowUserModal(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            
            <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden relative z-10 flex flex-col max-h-[90vh]">
              
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h2 className="text-xl font-bold text-slate-800">Manage Staff (Officers & Workers)</h2>
                <button onClick={() => setShowUserModal(false)} className="text-slate-400 hover:text-slate-600 text-2xl">×</button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                
                {/* Add User Form */}
                <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 mb-8">
                  <h3 className="font-bold text-blue-900 mb-4">Add New Staff Member</h3>
                  <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input required placeholder="Full Name" className="p-3 rounded-lg border border-blue-200 outline-none focus:ring-2 focus:ring-blue-500" value={newUser.name} onChange={e => setNewUser({...newUser, name: e.target.value})} />
                    <input required type="email" placeholder="Email" className="p-3 rounded-lg border border-blue-200 outline-none focus:ring-2 focus:ring-blue-500" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
                    <input required type="password" placeholder="Password" className="p-3 rounded-lg border border-blue-200 outline-none focus:ring-2 focus:ring-blue-500" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
                    <input required type="tel" placeholder="Phone" className="p-3 rounded-lg border border-blue-200 outline-none focus:ring-2 focus:ring-blue-500" value={newUser.phone} onChange={e => setNewUser({...newUser, phone: e.target.value})} />
                    <input required placeholder="Address" className="p-3 rounded-lg border border-blue-200 outline-none focus:ring-2 focus:ring-blue-500 md:col-span-2" value={newUser.address} onChange={e => setNewUser({...newUser, address: e.target.value})} />
                    
                    <select className="p-3 rounded-lg border border-blue-200 outline-none" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                      <option value="worker">Local Worker</option>
                      <option value="officer">Department Officer</option>
                      <option value="admin">Admin</option>
                    </select>

                    <select className="p-3 rounded-lg border border-blue-200 outline-none" value={newUser.department} onChange={e => setNewUser({...newUser, department: e.target.value})}>
                      <option value="Electricity">Electricity</option>
                      <option value="Sanitation">Sanitation</option>
                      <option value="Public Works">Public Works</option>
                      <option value="Drainage">Drainage</option>
                      <option value="Other">Other</option>
                    </select>

                    <button className="md:col-span-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg transition">Create Account</button>
                  </form>
                </div>

                {/* Users List */}
                <h3 className="font-bold text-slate-800 mb-4">Existing Users</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs">
                      <tr>
                        <th className="p-3">Name</th>
                        <th className="p-3">Role</th>
                        <th className="p-3">Department</th>
                        <th className="p-3">Email</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map(u => (
                        <tr key={u._id}>
                          <td className="p-3 font-medium text-slate-800">{u.name}</td>
                          <td className="p-3 uppercase text-xs font-bold">{u.role}</td>
                          <td className="p-3">{u.department || '-'}</td>
                          <td className="p-3">{u.email}</td>
                          <td className="p-3 text-right">
                            {u.role !== 'admin' && (
                              <button onClick={() => handleDeleteUser(u._id)} className="text-red-500 hover:text-red-700 font-bold text-xs hover:bg-red-50 px-2 py-1 rounded">Remove</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default AdminDashboard;