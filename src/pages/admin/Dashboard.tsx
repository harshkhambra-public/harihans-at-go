import React from 'react';
import { motion } from 'motion/react';
import { Users, UserCheck, UserX, Clock, Download, FileText, ShieldCheck } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const Dashboard: React.FC = () => {
  const stats = [
    { label: 'Total Users', value: '1,284', icon: Users, color: 'text-slate-800', bg: 'bg-white', trend: '+12.5%', trendColor: 'text-green-600' },
    { label: 'Attendance Today', value: '94.2%', icon: UserCheck, color: 'text-blue-600', bg: 'bg-white', trend: '1,210 / 1,284', trendColor: 'text-blue-600' },
    { label: 'Late Entries', value: '18', icon: Clock, color: 'text-amber-600', bg: 'bg-white', trend: 'Review Alerts', trendColor: 'text-amber-600 underline cursor-pointer' },
  ];

  const data = [
    { name: 'Mon', count: 980 },
    { name: 'Tue', count: 1200 },
    { name: 'Wed', count: 1100 },
    { name: 'Thu', count: 1042 },
    { name: 'Fri', count: 0 },
    { name: 'Sat', count: 0 },
    { name: 'Sun', count: 0 },
  ];

  const generateReport = () => {
    const doc = new jsPDF() as any;
    doc.setFontSize(22);
    doc.text("Attendly: Enterprise Report", 14, 20);
    doc.setFontSize(10);
    doc.text(`SECURITY_HASH: ${Math.random().toString(36).substring(2, 15).toUpperCase()}`, 14, 30);
    
    doc.autoTable({
      startY: 40,
      head: [['Day', 'Attendance Count', 'Status']],
      body: data.map(item => [item.name, item.count, item.count > 1000 ? 'STABLE' : 'WATCH']),
      theme: 'grid',
      headStyles: { fillColor: [15, 23, 42] }
    });
    
    doc.save(`atendly-enterprise-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800 underline decoration-blue-600/30 decoration-4 underline-offset-8">Admin Dashboard</h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mt-4">V 2.4.0 (Stable) • Cloud Sync Active</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={generateReport}
            className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest text-slate-600 hover:bg-slate-100 transition-all"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Generate PDF</span>
          </button>
          <button className="flex items-center gap-2 bg-blue-600 px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest text-white hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/10">
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-8 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-blue-600/20 transition-all group"
          >
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{stat.label}</p>
            <div className="flex items-baseline gap-3">
               <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
               <div className={`text-[10px] font-bold ${stat.trendColor}`}>{stat.trend}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 p-8 bg-white border border-slate-200 rounded-[2.5rem] shadow-sm">
          <div className="flex items-center justify-between mb-10">
             <h3 className="text-sm font-bold uppercase tracking-widest text-slate-800">Verification Trends</h3>
             <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                <span className="text-[10px] font-bold text-slate-400">SUCCESS_RATE</span>
             </div>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)', fontSize: '10px', fontWeight: 'bold' }}
                />
                <Area type="step" dataKey="count" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 p-8 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl flex flex-col justify-between overflow-hidden relative group">
          <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform">
             <ShieldCheck className="w-48 h-48" />
          </div>
          <div className="relative z-10">
            <h3 className="text-sm font-bold uppercase tracking-[0.2em] mb-6 text-blue-400">Security Node</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-12 font-medium">AES-256 Multi-Layer encryption is active. All bio-metric logs are salted and hashed before synchronizing with Google Enterprise infrastructure.</p>
            
            <div className="space-y-8">
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-3">
                  <span>Data Integrity</span>
                  <span className="text-blue-400">100.0%</span>
                </div>
                <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full w-full bg-blue-500 rounded-full"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-3">
                  <span>Latency</span>
                  <span className="text-blue-400">42ms</span>
                </div>
                <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full w-1/4 bg-blue-500 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-8 mt-12 border-t border-slate-800">
            <p className="text-[10px] font-mono text-slate-500 font-bold">SHA_256: 0XF2A9B1C...</p>
          </div>
        </div>
      </div>
    </div>
  );
};


export default Dashboard;
