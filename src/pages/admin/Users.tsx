import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserPlus, MoreVertical, Edit2, Trash2, Mail, ShieldCheck } from 'lucide-react';

const Users: React.FC = () => {
  const [users] = useState([
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Staff', joined: '2026-01-12' },
    { id: 2, name: 'Sarah Smith', email: 'sarah@example.com', role: 'Staff', joined: '2026-02-05' },
    { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'Manager', joined: '2026-01-20' },
  ]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div className="flex items-center justify-between border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">User Directory</h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mt-4">Node Management • 1,284 Total Records</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 px-6 py-3.5 rounded-xl text-[10px] font-bold uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/10">
          <UserPlus className="w-4 h-4" />
          <span>Provision New User</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {users.map((user, index) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-8 relative group"
          >
            <div className="absolute top-8 right-8">
              <button className="p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-300 hover:text-slate-600">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-[1.5rem] bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 font-bold text-2xl group-hover:bg-blue-50 group-hover:text-blue-600 group-hover:border-blue-100 transition-all">
                {user.name.charAt(0)}
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-slate-800">{user.name}</h3>
                <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] font-bold uppercase tracking-widest rounded leading-none">
                  ROLE_{user.role.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 bg-slate-50 px-5 py-3 rounded-2xl border border-slate-100/50">
                 <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 opacity-40" />
                    <span className="truncate max-w-[150px]">{user.email}</span>
                 </div>
                 <ShieldCheck className="w-3 h-3 text-blue-600" />
              </div>
            </div>

            <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
               <span className="text-[9px] text-slate-300 font-bold uppercase tracking-widest">Entry_{user.joined}</span>
               <div className="flex gap-2">
                 <button className="p-2 bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-all border border-slate-100">
                    <Edit2 className="w-4 h-4" />
                 </button>
                 <button className="p-2 bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-all border border-slate-100">
                    <Trash2 className="w-4 h-4" />
                 </button>
               </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};


export default Users;
