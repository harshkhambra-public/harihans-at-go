import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { History as HistoryIcon, MapPin, Calendar as CalendarIcon, Clock, LayoutGrid, List } from 'lucide-react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format, isSameDay, parseISO } from 'date-fns';

const History: React.FC = () => {
  const [view, setView] = useState<'calendar' | 'list'>('calendar');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const localHistory = JSON.parse(localStorage.getItem('attendance_history') || '[]');
    setHistory(localHistory);
  }, []);

  const getDayStatus = (d: Date) => {
    if (d > new Date()) return null;
    const dayRecords = history.filter(h => isSameDay(parseISO(h.date), d));
    if (dayRecords.length > 0) {
      // Logic: If any record for the day is On-Time or Full Day, consider it a verified 'Present' state for the calendar dot
      return dayRecords.some(r => r.status === 'On-Time' || r.status === 'Full Day') ? 'On-Time' : 'Late';
    }
    if (d.getDay() === 0) return 'Holiday';
    return 'Absent';
  };

  const tileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const status = getDayStatus(date);
      if (status === 'On-Time') return <div className="dot-indicator dot-present" />;
      if (status === 'Late' || status === 'Absent') return <div className="dot-indicator dot-absent" />;
    }
    return null;
  };

  const selectedRecords = history.filter(h => isSameDay(parseISO(h.date), selectedDate));

  return (
    <div className="p-8 max-w-lg mx-auto space-y-10 pb-40">
      <div className="flex items-center justify-between border-b border-slate-200 pb-8">
        <div>
          <h3 className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black mb-2">Biometric Audit</h3>
          <h1 className="text-3xl font-black tracking-tight text-slate-800">History</h1>
        </div>
        
        <div className="flex bg-slate-100 p-1.5 rounded-[1.5rem]">
          <button 
            onClick={() => setView('calendar')}
            className={`p-3 rounded-xl transition-all active:scale-90 ${view === 'calendar' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
          >
            <LayoutGrid className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setView('list')}
            className={`p-3 rounded-xl transition-all active:scale-90 ${view === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {view === 'calendar' ? (
          <motion.div
            key="calendar-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm">
              <Calendar 
                className="attendance-calendar"
                onChange={(v) => setSelectedDate(v as Date)}
                value={selectedDate}
                tileContent={tileContent}
                formatShortWeekday={(locale, date) => format(date, 'EEEEE')}
              />
              
              <div className="mt-10 pt-8 border-t border-slate-50 flex items-center justify-center gap-8">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]"></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Verified</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]"></div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Breach/Miss</span>
                </div>
              </div>
            </div>

            {/* Selection Details Panel */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-[10px] text-slate-500 font-black uppercase tracking-[0.25em]">
                  Audit for {format(selectedDate, 'MMM dd, yyyy')}
                </h3>
              </div>
              
              <AnimatePresence mode="popLayout">
                {selectedRecords.length > 0 ? (
                  selectedRecords.map((record) => (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, scale: 0.98, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98, y: -10 }}
                      className="bg-white p-7 rounded-[2.75rem] border border-slate-200 shadow-[0_10px_40px_rgba(0,0,0,0.02)] flex flex-col gap-8"
                    >
                      <div className="flex items-center gap-6">
                        <div className="w-24 h-24 rounded-[2rem] bg-slate-50 border border-slate-100 overflow-hidden shadow-inner ring-4 ring-slate-50/50">
                          <img src={record.selfie} alt="Bio Proof" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${record.type === 'IN' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white'}`}>
                              {record.type === 'IN' ? 'PUNCH_IN' : 'PUNCH_OUT'}
                            </span>
                            <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                              record.status === 'On-Time' || record.status === 'Full Day' ? 'border-green-100 text-green-700 bg-green-50' : 
                              record.status === 'Late' || record.status === 'Half Day' ? 'border-amber-100 text-amber-700 bg-amber-50' :
                              'border-red-100 text-red-700 bg-red-50'
                            }`}>
                              {record.status}
                            </span>
                            {record.security === 'LOCAL_BYPASS_DETECTED' && (
                              <span className="text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-red-600 text-white animate-pulse">
                                SECURITY_ALERT
                              </span>
                            )}
                          </div>
                          <p className="text-3xl font-black text-slate-800 tracking-tight">{record.time}</p>
                          {record.remarks && (
                            <p className="text-[10px] text-slate-400 font-bold italic mt-2">"{record.remarks}"</p>
                          )}
                        </div>
                      </div>
                      
                      <motion.a 
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.98 }}
                        href={`https://www.google.com/maps?q=${record.lat || 29.3820},${record.lng || 76.8291}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-4 bg-slate-50 p-5 rounded-[1.75rem] border border-slate-100 hover:border-blue-600/30 hover:bg-blue-50/50 transition-all cursor-pointer group/loc"
                      >
                        <div className="w-10 h-10 bg-white rounded-2xl text-blue-600 shadow-sm flex items-center justify-center group-hover/loc:bg-blue-600 group-hover/loc:text-white transition-all">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.15em] mb-0.5">Verification Lat/Long Node</p>
                          <p className="text-xs font-bold text-slate-800 truncate">{record.location}</p>
                          <p className="text-[9px] font-mono text-slate-400 font-bold tracking-tighter mt-1 opacity-60">
                             COORDS: {record.lat?.toFixed(4) || '29.3820'}, {record.lng?.toFixed(4) || '76.8291'}
                          </p>
                        </div>
                      </motion.a>
                    </motion.div>
                  ))
                ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-slate-50/50 border-2 border-dashed border-slate-200 rounded-[3rem] p-16 text-center"
                  >
                    <CalendarIcon className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">No Bio-Data Found</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="list-view"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {history.map((record, index) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-[0_4px_15px_rgba(0,0,0,0.01)] flex items-center justify-between group hover:border-blue-600/20 transition-all border-l-4 border-l-slate-100 hover:border-l-blue-600"
              >
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 overflow-hidden shadow-inner flex shrink-0">
                     <img src={record.selfie} alt="Selfie" className="w-full h-full object-cover opacity-80 group-hover:opacity-100" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${record.type === 'IN' ? 'bg-blue-50 text-blue-600' : 'bg-slate-900 text-white'}`}>
                         {record.type === 'IN' ? 'PUNCH_IN' : 'PUNCH_OUT'}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{record.date}</span>
                    </div>
                    
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold text-slate-800 tracking-tight">{record.time}</span>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter max-w-[120px] truncate">{record.location}</p>
                    </div>
                  </div>
                </div>
                
                <div className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border shrink-0 min-w-[70px] text-center ${
                  record.status === 'On-Time' || record.status === 'Full Day'
                    ? 'bg-green-50 text-green-600 border-green-200 shadow-sm' 
                    : 'bg-amber-50 text-amber-600 border-amber-200 shadow-sm'
                }`}>
                  {record.status === 'On-Time' || record.status === 'Full Day' ? 'VERIFIED' : record.status.toUpperCase()}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-center text-[10px] text-slate-300 font-bold uppercase tracking-widest mt-12">Verified by Attendly Enterprise Core</p>
    </div>
  );
};

export default History;
