import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserPlus, MoreVertical, Edit2, Trash2, Mail, ShieldCheck, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: string;
  joined: string;
  basePay: number;
  overtimeRate: number;
  bonus: number;
}

const Users: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserRecord[]>([
    { id: 1, name: 'Harsh Khambra', email: 'harsh@harihans.com', role: 'Staff', joined: '2026-01-12', basePay: 20000, overtimeRate: 500, bonus: 2000 },
    { id: 2, name: 'John Doe', email: 'john@example.com', role: 'Manager', joined: '2026-02-05', basePay: 35000, overtimeRate: 800, bonus: 5000 },
  ]);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [showOtp, setShowOtp] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [tempUser, setTempUser] = useState<UserRecord | null>(null);

  const handleRequestUpdate = async () => {
    try {
      await api.post('/admin/request-otp');
      setShowOtp(true);
    } catch (err) {
      alert('Failed to send OTP');
    }
  };

  const handleVerifyAndUpdateUser = async () => {
    if (!tempUser) return;
    try {
      await api.patch(`/attendance/update/${tempUser.id}`, { 
        ...tempUser, 
        type: 'SALARY_CHANGE',
        otp: otpValue 
      });
      setUsers(users.map(u => u.id === tempUser.id ? tempUser : u));
      setEditingUser(null);
      setShowOtp(false);
      setOtpValue('');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Update failed');
    }
  };

  const handleUpdateClick = (user: UserRecord) => {
    setTempUser(user);
    handleRequestUpdate();
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div className="flex items-center justify-between border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-800 italic">User Directory</h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black mt-2">Harihans Private Limited • Node Management</p>
        </div>
        <button className="flex items-center gap-2 bg-slate-900 px-7 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-white hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/10">
          <UserPlus className="w-4 h-4" />
          <span>Provision Node</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {users.map((user, index) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm hover:border-slate-900/20 transition-all group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 -mr-16 -mt-16 rounded-full group-hover:bg-blue-50 transition-colors"></div>
            
            <div className="relative z-10 space-y-8">
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 rounded-[2rem] bg-slate-900 text-white flex items-center justify-center font-black text-2xl shadow-xl shadow-slate-900/20">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-800">{user.name}</h3>
                  <div className="flex gap-2 items-center">
                    <span className="px-2.5 py-0.5 bg-blue-600 text-white text-[8px] font-black uppercase tracking-widest rounded-lg">
                      {user.role}
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{user.joined}</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-black text-slate-500 truncate max-w-[150px]">{user.email}</span>
                </div>
                <ShieldCheck className="w-4 h-4 text-green-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100">
                    <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mb-1">Base Salary</p>
                    <p className="text-lg font-black text-slate-800">₹{user.basePay.toLocaleString()}</p>
                 </div>
                 <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100">
                    <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mb-1">Bonus</p>
                    <p className="text-lg font-black text-blue-600">₹{user.bonus.toLocaleString()}</p>
                 </div>
              </div>

              <div className="pt-6 border-t border-slate-50 flex gap-4">
                 <button 
                   onClick={() => setEditingUser(user)}
                   className="flex-1 bg-slate-100 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                 >
                   Edit Salary
                 </button>
                 <button 
                   onClick={() => navigate(`/admin/users/${user.id}`)}
                   className="px-4 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors"
                   title="View Detailed Audit"
                 >
                   <ExternalLink className="w-4 h-4" />
                 </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {editingUser && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[3rem] w-full max-w-lg p-12 shadow-2xl overflow-y-auto max-h-[90vh]"
          >
            <h2 className="text-3xl font-black text-slate-800 mb-2 italic">Salary Provisioning</h2>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-12">Authorized Payroll Override Engine</p>
            
            <div className="space-y-8 mb-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block italic">Base Pay (Monthly)</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-5 outline-none focus:border-slate-900 font-black text-slate-800 transition-all"
                    value={editingUser.basePay}
                    onChange={e => setEditingUser({...editingUser, basePay: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block italic">Overtime Rate / Hour</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-5 outline-none focus:border-slate-900 font-black text-slate-800 transition-all"
                    value={editingUser.overtimeRate}
                    onChange={e => setEditingUser({...editingUser, overtimeRate: parseInt(e.target.value)})}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block italic">Allowance / Bonus</label>
                  <input 
                    type="number" 
                    className="w-full bg-blue-50 border border-blue-100 rounded-2xl p-5 outline-none focus:border-blue-600 font-black text-blue-600 transition-all"
                    value={editingUser.bonus}
                    onChange={e => setEditingUser({...editingUser, bonus: parseInt(e.target.value)})}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button onClick={() => setEditingUser(null)} className="flex-1 py-5 rounded-[1.5rem] bg-slate-100 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:bg-slate-200 transition-all">Abort</button>
              <button 
                onClick={() => handleUpdateClick(editingUser)}
                className="flex-1 py-5 rounded-[1.5rem] bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest shadow-2xl shadow-slate-900/20 hover:bg-slate-800 transition-all"
              >
                Request Sync OTP
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showOtp && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[3rem] w-full max-w-sm p-12 text-center shadow-2xl"
          >
            <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
               <ShieldCheck className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-black text-slate-800 mb-2">Second Factor</h2>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-10 leading-relaxed">Enter the code sent to administrator endpoint to authorize salary node modification.</p>
            
            <input 
              type="text" 
              maxLength={6}
              placeholder="000000"
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl p-6 text-center text-3xl font-black tracking-[0.5em] mb-10 outline-none focus:border-blue-600 transition-all"
              value={otpValue}
              onChange={e => setOtpValue(e.target.value)}
            />

            <button 
              onClick={handleVerifyAndUpdateUser}
              className="w-full py-6 rounded-2xl bg-blue-600 text-white font-black uppercase tracking-widest text-[11px] shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all mb-4"
            >
              Verify & Commit
            </button>
            <button onClick={() => setShowOtp(false)} className="text-[10px] font-black text-slate-300 uppercase tracking-widest hover:text-slate-500 transition-colors">Cancel Authorization</button>
          </motion.div>
        </div>
      )}
    </div>
  );
};


export default Users;
