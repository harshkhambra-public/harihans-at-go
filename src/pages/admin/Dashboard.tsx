import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, UserCheck, UserX, Clock, Download, FileText, ShieldCheck } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [otpEnabled, setOtpEnabled] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const [logsRes, configRes] = await Promise.all([
          api.get('/attendance/admin'),
          api.get('/admin/config')
        ]);
        setLogs(logsRes.data);
        setOtpEnabled(configRes.data.otpEnabled);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const toggleOtp = async () => {
    try {
      const res = await api.post('/admin/config/toggle-otp', { enabled: !otpEnabled });
      setOtpEnabled(res.data.otpEnabled);
    } catch (e) {
      alert('Failed to toggle OTP');
    }
  };

  const alerts = logs.filter(l => l.security === 'LOCAL_BYPASS_DETECTED');
  const onTimeCount = logs.filter(l => l.status === 'On-Time').length;

  const stats = [
    { label: 'Total Verified Nodes', value: logs.length.toString(), icon: Users, color: 'text-slate-800', bg: 'bg-white', trend: '+12.5%', trendColor: 'text-green-600' },
    { label: 'On-Time Accuracy', value: logs.length > 0 ? `${Math.round((onTimeCount / logs.length) * 100)}%` : '0%', icon: UserCheck, color: 'text-blue-600', bg: 'bg-white', trend: `${onTimeCount} / ${logs.length}`, trendColor: 'text-blue-600' },
    { label: 'Security Alerts', value: alerts.length.toString(), icon: Clock, color: 'text-amber-600', bg: 'bg-white', trend: 'VPN Sync Risk', trendColor: 'text-red-600 font-black' },
  ];

  const data = [
    { name: 'Mon', count: 42 },
    { name: 'Tue', count: 56 },
    { name: 'Wed', count: 48 },
    { name: 'Thu', count: 62 },
    { name: 'Fri', count: logs.length },
    { name: 'Sat', count: 0 },
    { name: 'Sun', count: 0 },
  ];

  const generateReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("Harihans Enterprise Audit", 14, 20);
    doc.setFontSize(10);
    doc.text(`REPORT_ID: ${Math.random().toString(36).substring(2, 12).toUpperCase()}`, 14, 30);
    
    autoTable(doc, {
      startY: 40,
      head: [['Employee', 'Status', 'Sync Node', 'Location']],
      body: logs.map(l => [l.name, l.status, l.time, l.location]),
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42] }
    });
    
    doc.save(`audit-report-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-800 italic underline decoration-slate-900/10 underline-offset-8">Harihans Cloud Admin</h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black mt-4">V 3.1.0 (Enterprise) • Audit Engine Active</p>
        </div>
        <div className="flex gap-3">
          <button 
            disabled={user?.role !== 'admin'}
            onClick={toggleOtp}
            className={`flex items-center gap-3 px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm ${
              user?.role !== 'admin' ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95'
            } ${
              otpEnabled ? 'bg-green-50 text-green-700 border-2 border-green-200' : 'bg-slate-50 text-slate-400 border-2 border-slate-200'
            }`}
          >
            <ShieldCheck className={`w-4 h-4 ${otpEnabled ? 'text-green-600' : 'text-slate-400'}`} />
            <span>Salary OTP: {otpEnabled ? 'ENABLED' : 'DISABLED'}</span>
          </button>
          <button 
            onClick={generateReport}
            className="flex items-center gap-2 bg-white border-2 border-slate-900 px-6 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-900 hover:bg-slate-50 transition-all shadow-sm"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Generate Audit</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-8 bg-white border border-slate-200 rounded-[2.5rem] shadow-sm hover:border-slate-900/20 transition-all group"
          >
            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-2">{stat.label}</p>
            <div className="flex items-baseline gap-3">
               <p className="text-3xl font-black text-slate-800 tracking-tighter">{stat.value}</p>
               <div className={`text-[10px] font-black ${stat.trendColor}`}>{stat.trend}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 p-10 bg-white border border-slate-200 rounded-[3rem] shadow-sm">
          <div className="flex items-center justify-between mb-10">
             <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node Sync Trends</h3>
             <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse"></div>
                <span className="text-[10px] font-black text-slate-400">LIVE_DATA_STREAM</span>
             </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#f8fafc" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} />
                <Tooltip 
                  cursor={{ stroke: '#e2e8f0', strokeWidth: 2 }}
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '10px', fontWeight: '900', padding: '15px' }}
                />
                <Area type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={4} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 p-10 bg-slate-900 text-white rounded-[3rem] shadow-2xl flex flex-col justify-between overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-125 transition-transform duration-700">
             <ShieldCheck className="w-56 h-56" />
          </div>
          <div className="relative z-10">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] mb-8 text-blue-400">Security Infrastructure</h3>
            
            <div className="space-y-10">
              {alerts.length > 0 ? (
                <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl">
                   <p className="text-red-400 text-[10px] font-black uppercase mb-2">High Risk Detected</p>
                   <p className="text-xs font-bold leading-relaxed">{alerts.length} nodes attempting bypass via Proxy/VPN. Integrity logs tagged for review.</p>
                </div>
              ) : (
                <p className="text-xs text-slate-400 leading-relaxed mb-12 font-bold italic">"Quantum encryption protocols are stable. Zero integrity failures detected in the current session cycle."</p>
              )}
              
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                    <span>Audit Stability</span>
                    <span className="text-blue-400">STABLE_NODE</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full w-full bg-blue-500 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-10 mt-12 border-t border-slate-800">
            <p className="text-[10px] font-mono text-slate-500 font-bold tracking-tighter">SECURE_VERIFICATION_ACTIVE</p>
            <p className="text-[8px] text-slate-600 mt-2">© Harihans Private Limited</p>
          </div>
        </div>
      </div>
    </div>
  );
};


export default Dashboard;
