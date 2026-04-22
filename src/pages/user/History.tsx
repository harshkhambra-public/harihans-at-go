import React from 'react';
import { motion } from 'motion/react';
import { History as HistoryIcon, MapPin, Calendar, Clock } from 'lucide-react';

const History: React.FC = () => {
  // Mock history data
  const history = [
    { id: 1, date: '2026-04-22', time: '09:12 AM', status: 'On-Time', location: 'Office Entrance' },
    { id: 2, date: '2026-04-21', time: '09:05 AM', status: 'On-Time', location: 'Office Entrance' },
    { id: 3, date: '2026-04-20', time: '09:30 AM', status: 'Late', location: 'Main Building' },
  ];

  return (
    <div className="p-8 max-w-lg mx-auto space-y-10">
      <div className="border-b border-slate-200 pb-8">
        <h3 className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mb-2">Personal Records</h3>
        <h1 className="text-3xl font-bold tracking-tight text-slate-800">Verification History</h1>
      </div>

      <div className="space-y-6">
        {history.map((record, index) => (
          <motion.div
            key={record.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-[0_4px_15px_rgba(0,0,0,0.01)] flex items-center justify-between group hover:border-blue-600/20 transition-all"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 transition-colors group-hover:bg-blue-50 group-hover:text-blue-600">
                  <Calendar className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{record.date}</span>
              </div>
              
              <div className="flex items-baseline gap-3 px-1">
                <span className="text-xl font-bold text-slate-800">{record.time}</span>
                <span className="text-[9px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded uppercase tracking-tighter">{record.location.replace(' ', '_').toUpperCase()}</span>
              </div>
            </div>
            
            <div className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border ${
              record.status === 'On-Time' 
                ? 'bg-green-50 text-green-600 border-green-100' 
                : 'bg-amber-50 text-amber-600 border-amber-100 italic'
            }`}>
              {record.status === 'On-Time' ? 'STABLE' : 'LATE_SYNC'}
            </div>
          </motion.div>
        ))}
      </div>

      <p className="text-center text-[10px] text-slate-300 font-bold uppercase tracking-widest mt-12">Verified by Attendly Enterprise Core</p>
    </div>
  );
};


export default History;
