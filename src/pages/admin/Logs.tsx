import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Map, Clock, User, ImageIcon, MapPin, Search, Filter, ArrowRight, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

interface AttendanceLog {
  id: number;
  userId: string;
  name: string;
  time: string;
  date: string;
  location: string;
  status: string;
  img: string;
  lat?: number;
  lng?: number;
  security?: string;
  remarks?: string;
}

const Logs: React.FC = () => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState<AttendanceLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'ALERTS'>('ALL');
  const [editingLog, setEditingLog] = useState<AttendanceLog | null>(null);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await api.get('/attendance/admin');
      setLogs(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id: number, status: string, remarks: string) => {
    try {
      await api.patch(`/attendance/update/${id}`, { status, remarks });
      setLogs(logs.map(l => l.id === id ? { ...l, status, remarks } : l));
    } catch (err) {
      alert('Update failed');
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.name.toLowerCase().includes(search.toLowerCase()) ||
                         log.status.toLowerCase().includes(search.toLowerCase());
    const matchesAlert = filter === 'ALERTS' ? log.security === 'LOCAL_BYPASS_DETECTED' : true;
    return matchesSearch && matchesAlert;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">Audit Trial</h3>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Verification Logs</h1>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={() => setFilter(filter === 'ALL' ? 'ALERTS' : 'ALL')}
             className={`px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${filter === 'ALERTS' ? 'bg-red-600 text-white shadow-lg shadow-red-200' : 'bg-slate-100 text-slate-600'}`}
           >
             {filter === 'ALERTS' ? 'SECURITY_ALERTS_ONLY' : 'FILTER_ALERTS'}
           </button>
           <button onClick={fetchLogs} className="bg-slate-900 text-white px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest">Refresh Nodes</button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search verified nodes..."
            className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-11 pr-4 outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-600 transition-all font-medium text-sm text-slate-700"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                <th className="px-8 py-6">Identity Node</th>
                <th className="px-8 py-6">Temporal Sync</th>
                <th className="px-8 py-6">Geo-Lock</th>
                <th className="px-8 py-6">Bio-Proof</th>
                <th className="px-8 py-6">Integrity</th>
                <th className="px-8 py-6">Audit Node</th>
                <th className="px-8 py-6 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredLogs.map((log, index) => (
                <motion.tr
                  key={log.id}
                  className="hover:bg-slate-50/50 transition-colors group text-sm"
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 font-black group-hover:bg-blue-600 group-hover:text-white transition-all text-xs">
                        {log.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-black text-slate-800">{log.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">UID: {log.userId || 'NODE_GUEST'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-bold text-slate-600">{log.date}</p>
                    <p className="text-[11px] font-black text-slate-400 font-mono italic">{log.time}</p>
                  </td>
                  <td className="px-8 py-6">
                    <a 
                      href={`https://www.google.com/maps?q=${log.lat || 29.3820},${log.lng || 76.8291}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 text-blue-600 font-mono text-[10px] bg-blue-50/50 px-3 py-1.5 rounded-lg w-fit border border-blue-100 hover:bg-blue-600 hover:text-white transition-all"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="truncate max-w-[120px]">{log.location}</span>
                    </a>
                  </td>
                  <td className="px-8 py-6">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden ring-2 ring-white shadow-sm">
                      <img src={log.img} alt="Proof" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className={`flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest ${log.security === 'LOCAL_BYPASS_DETECTED' ? 'text-red-500' : 'text-green-600'}`}>
                      <div className={`w-1.5 h-1.5 rounded-full ${log.security === 'LOCAL_BYPASS_DETECTED' ? 'bg-red-500' : 'bg-green-600'}`}></div>
                      {log.security === 'LOCAL_BYPASS_DETECTED' ? 'VPN_SUSPECT' : 'TRUSTED'}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-2">
                      <select 
                        value={log.status}
                        onChange={(e) => handleUpdate(log.id, e.target.value, log.remarks || '')}
                        className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-[10px] font-black uppercase outline-none focus:border-slate-900 w-full"
                      >
                         <option value="On-Time">On-Time</option>
                         <option value="Late">Late</option>
                         <option value="Absent">Absent</option>
                      </select>
                      <input 
                        type="text"
                        placeholder="Add Remarks..."
                        className="bg-slate-50 border border-slate-100 rounded-lg px-3 py-1.5 text-[9px] font-bold outline-none focus:border-slate-300 w-full"
                        defaultValue={log.remarks || ''}
                        onBlur={(e) => handleUpdate(log.id, log.status, e.target.value)}
                      />
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-4">
                      <button 
                        onClick={() => navigate(`/admin/users/${log.userId || log.name}`)}
                        className="p-2 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="View Audit Node"
                      >
                         <ExternalLink className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleUpdate(log.id, log.status, log.remarks || '')}
                        className="text-slate-400 hover:text-blue-600 font-black text-[10px] uppercase tracking-widest underline underline-offset-4"
                      >
                        Sync
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingLog && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[2.5rem] w-full max-w-md p-10 shadow-2xl"
          >
            <h2 className="text-2xl font-black text-slate-800 mb-2">Modify Integrity Node</h2>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-10">Manual Override Active</p>
            
            <div className="space-y-6 mb-10">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Integrity Status</label>
                <div className="grid grid-cols-2 gap-3">
                  {['On-Time', 'Late', 'Half Day', 'Full Day', 'Absent'].map(s => (
                    <button
                      key={s}
                      onClick={() => setNewStatus(s)}
                      className={`py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                        newStatus === s ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-400 border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button onClick={() => setEditingLog(null)} className="flex-1 py-5 rounded-2xl bg-slate-50 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:bg-slate-100 transition-all">Cancel</button>
              <button 
                onClick={handleUpdate}
                className="flex-1 py-5 rounded-2xl bg-blue-600 text-white font-black uppercase text-[10px] tracking-widest shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all"
              >
                Sign & Update
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};


export default Logs;
