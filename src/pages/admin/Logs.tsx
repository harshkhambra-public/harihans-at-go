import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Map, Clock, User, ImageIcon, MapPin, Search, Filter, ArrowRight } from 'lucide-react';
import api from '../../lib/api';

interface AttendanceLog {
  id: number;
  name: string;
  time: string;
  date: string;
  location: string;
  status: string;
  img: string;
}

const Logs: React.FC = () => {
  const [logs, setLogs] = useState<AttendanceLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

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

  const filteredLogs = logs.filter(log => 
    log.name.toLowerCase().includes(search.toLowerCase()) ||
    log.status.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div>
        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">Audit Trial</h3>
        <h1 className="text-3xl font-bold tracking-tight text-slate-800">Verification Logs</h1>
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
        <button className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-600 hover:bg-slate-100 transition-all">
          <Filter className="w-4 h-4" />
          <span>Filter Status</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                <th className="px-8 py-5">Node Name</th>
                <th className="px-8 py-5">Timestamp</th>
                <th className="px-8 py-5">Geo-Lock Hash</th>
                <th className="px-8 py-5">Face ID Proof</th>
                <th className="px-8 py-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredLogs.map((log, index) => (
                <motion.tr
                  key={log.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-slate-50/30 transition-colors group text-sm"
                >
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 font-bold group-hover:bg-blue-600 group-hover:text-white transition-all text-[10px]">
                        {log.name.charAt(0)}
                      </div>
                      <span className="font-bold text-slate-800">{log.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="font-medium text-slate-600">{log.date}, </span>
                    <span className="font-bold text-slate-400 font-mono text-[11px]">{log.time}</span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2 text-blue-600 font-mono text-[10px] bg-blue-50/50 px-3 py-1 rounded w-fit">
                      <MapPin className="w-3 h-3" />
                      <span>{log.location}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <button className="w-10 h-10 border border-slate-100 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors bg-slate-50 overflow-hidden">
                      <img src={log.img} alt="Proof" className="w-full h-full object-cover opacity-80 group-hover:opacity-100" />
                    </button>
                  </td>
                  <td className="px-8 py-5">
                    <span className={log.status === 'On-Time' ? 'badge-verified' : 'badge-warning'}>
                      {log.status === 'On-Time' ? 'VERIFIED' : log.status.toUpperCase()}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {filteredLogs.length === 0 && (
            <div className="p-20 text-center text-slate-400 text-xs font-bold uppercase tracking-widest bg-slate-50/20">NO_RECORDS_MATCHING_SEARCH</div>
          )}
        </div>
        <div className="px-8 py-4 bg-slate-50/50 border-t border-slate-50 flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
           <span>Total: {filteredLogs.length} nodes</span>
           <span className="hover:text-blue-600 cursor-pointer transition-colors flex items-center gap-2">Next Page <ArrowRight className="w-3 h-3" /></span>
        </div>
      </div>
    </div>
  );
};


export default Logs;
