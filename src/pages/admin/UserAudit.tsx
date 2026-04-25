import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowLeft, Calendar as CalendarIcon, MapPin, 
  ShieldAlert, ShieldCheck, Camera, 
  ChevronLeft, ChevronRight, Download,
  Clock, CheckCircle2, XCircle
} from 'lucide-react';
import api from '../../lib/api';

interface AuditLog {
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

const UserAudit: React.FC = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    const fetchUserLogs = async () => {
      try {
        const res = await api.get('/attendance/admin');
        const userLogs = res.data.filter((l: any) => l.userId === userId || l.name === userId);
        setLogs(userLogs);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchUserLogs();
  }, [userId]);

  const daysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const startDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getLogsForDay = (day: number) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return logs.filter(l => l.date === dateStr);
  };

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  const monthName = currentMonth.toLocaleString('default', { month: 'long' });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-colors font-black uppercase text-[10px] tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Directory</span>
        </button>
        <div className="text-right">
          <h1 className="text-3xl font-black text-slate-800 italic">User Audit Node</h1>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Deep Scan Verification Active</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Calendar Section */}
        <div className="lg:col-span-7 bg-white rounded-[3rem] border border-slate-200 p-10 shadow-sm">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
              <CalendarIcon className="w-5 h-5 text-blue-600" />
              <span>{monthName} {currentMonth.getFullYear()}</span>
            </h3>
            <div className="flex gap-2">
              <button onClick={prevMonth} className="p-3 hover:bg-slate-50 rounded-xl transition-colors border border-slate-100">
                <ChevronLeft className="w-4 h-4 text-slate-400" />
              </button>
              <button onClick={nextMonth} className="p-3 hover:bg-slate-50 rounded-xl transition-colors border border-slate-100">
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-4">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
              <div key={`${d}-${idx}`} className="text-center text-[10px] font-black text-slate-300 uppercase tracking-widest mb-4">{d}</div>
            ))}
            
            {Array.from({ length: startDayOfMonth(currentMonth) }).map((_, i) => (
              <div key={`empty-${i}`} className="h-24"></div>
            ))}

            {Array.from({ length: daysInMonth(currentMonth) }).map((_, i) => {
              const day = i + 1;
              const dayLogs = getLogsForDay(day);
              const isAlert = dayLogs.some(l => l.security === 'LOCAL_BYPASS_DETECTED');
              const hasLogs = dayLogs.length > 0;
              
              return (
                <div 
                  key={day} 
                  className={`h-24 rounded-[1.5rem] p-3 border transition-all flex flex-col justify-between group ${
                    hasLogs 
                      ? (isAlert ? 'bg-red-50 border-red-100 hover:bg-red-100' : 'bg-slate-900 border-slate-900 shadow-xl shadow-slate-900/10') 
                      : 'bg-white border-slate-100 hover:border-slate-300'
                  }`}
                >
                  <span className={`text-[10px] font-black ${hasLogs ? 'text-white' : 'text-slate-300'}`}>{day}</span>
                  {hasLogs && (
                    <div className="flex -space-x-2 overflow-hidden">
                      {dayLogs.slice(0, 3).map((l, idx) => (
                        <div key={idx} className="w-6 h-6 rounded-lg ring-2 ring-slate-900 border border-slate-800 overflow-hidden bg-slate-800">
                          <img src={l.img} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Logs Section */}
        <div className="lg:col-span-5 space-y-6">
           <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-125 transition-transform duration-700">
                 <ShieldCheck className="w-48 h-48" />
              </div>
              <div className="relative z-10">
                 <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400 mb-6 font-mono">Real-Time Integrity Stream</h3>
                 <div className="space-y-6">
                    {logs.length > 0 ? (
                      logs.slice(0, 4).map((log, idx) => (
                        <motion.div 
                          key={log.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-sm"
                        >
                           <div className="w-12 h-12 rounded-xl overflow-hidden ring-2 ring-white/10">
                              <img src={log.img} className="w-full h-full object-cover grayscale" />
                           </div>
                           <div className="flex-1">
                              <p className="text-xs font-black italic">{log.status}</p>
                              <p className="text-[9px] text-white/40 font-bold font-mono">{log.date} @ {log.time}</p>
                           </div>
                           <div className="text-right">
                              {log.security === 'LOCAL_BYPASS_DETECTED' ? (
                                <ShieldAlert className="w-4 h-4 text-red-500" />
                              ) : (
                                <ShieldCheck className="w-4 h-4 text-green-500" />
                              )}
                           </div>
                        </motion.div>
                      ))
                    ) : (
                      <div className="py-10 text-center text-[10px] font-black uppercase tracking-widest text-white/20 italic">No node sync history detected</div>
                    )}
                 </div>
              </div>
           </div>

           <div className="bg-white rounded-[3rem] border border-slate-200 p-10 shadow-sm">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8">Node Stats</h3>
              <div className="grid grid-cols-2 gap-6">
                 <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Logs</p>
                    <p className="text-2xl font-black text-slate-800 italic">{logs.length}</p>
                 </div>
                 <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Alerts</p>
                    <p className="text-2xl font-black text-red-600 italic">{logs.filter(l => l.security === 'LOCAL_BYPASS_DETECTED').length}</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default UserAudit;
