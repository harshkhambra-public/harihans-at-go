import React, { useState } from 'react';
import { motion } from 'motion/react';
import { IndianRupee, FileText, Download, TrendingUp, Calendar, ShieldCheck } from 'lucide-react';
import jsPDF from 'jspdf';
import { useAuth } from '../../context/AuthContext';

const Salary: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Mock data based on 22 days present out of 25 (rest red)
  const stats = {
    presentDays: 22,
    totalDays: 25,
    perDayRate: 800,
    bonus: 2000,
  };

  const totalSalary = (stats.presentDays * stats.perDayRate) + stats.bonus;

  const generateSlip = () => {
    setLoading(true);
    const doc = new jsPDF() as any;
    
    doc.setFontSize(22);
    doc.text("Attendly Enterprise", 14, 20);
    doc.setFontSize(14);
    doc.text("SALARY SLIP - APRIL 2026", 14, 30);
    
    doc.setFontSize(10);
    doc.text(`Employee: ${user?.name || 'User'}`, 14, 45);
    doc.text(`Employee ID: ${user?.userId || 'E001'}`, 14, 50);
    doc.text(`Designation: Staff Node`, 14, 55);
    
    doc.setLineWidth(0.5);
    doc.line(14, 60, 196, 60);
    
    doc.text("Earnings", 14, 70);
    doc.text("Amount (INR)", 160, 70);
    
    doc.text(`Basic Pay (${stats.presentDays} Days @ ₹${stats.perDayRate})`, 14, 80);
    doc.text(`₹${stats.presentDays * stats.perDayRate}`, 160, 80);
    
    doc.text("Performance Bonus", 14, 90);
    doc.text(`₹${stats.bonus}`, 160, 90);
    
    doc.line(14, 100, 196, 100);
    doc.setFontSize(12);
    doc.text("Net Salary", 14, 110);
    doc.text(`₹${totalSalary}`, 160, 110);
    
    doc.setFontSize(10);
    doc.text("This is a computer generated slip for verification purposes.", 14, 130);
    doc.text(`Verification Hash: ${Math.random().toString(36).substring(7).toUpperCase()}`, 14, 135);

    setTimeout(() => {
      doc.save(`SalarySlip_${user?.name || 'User'}_April_2026.pdf`);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="p-8 max-w-lg mx-auto space-y-10 pb-20">
      <div className="border-b border-slate-200 pb-8">
        <h3 className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mb-2">Finance Node</h3>
        <h1 className="text-3xl font-bold tracking-tight text-slate-800">Salary Management</h1>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-10 opacity-10">
           <IndianRupee className="w-32 h-32" />
        </div>
        
        <div className="relative z-10">
           <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mb-2">Estimated Earnings</p>
           <h2 className="text-5xl font-bold mb-8">₹{totalSalary.toLocaleString()}</h2>
           
           <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-800">
              <div>
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Attendance</p>
                 <p className="text-lg font-bold">{stats.presentDays} / {stats.totalDays} Days</p>
              </div>
              <div>
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Sync Status</p>
                 <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <span className="text-lg font-bold">STABLE</span>
                 </div>
              </div>
           </div>
        </div>
      </motion.div>

      <div className="space-y-6">
         <h3 className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Document Portal</h3>
         
         <div className="bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                  <FileText className="w-6 h-6" />
               </div>
               <div>
                  <h4 className="font-bold text-slate-800">April 2026</h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter italic">Generated 2 days ago</p>
               </div>
            </div>
            <button 
              onClick={generateSlip}
              disabled={loading}
              className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:bg-blue-600 hover:text-white transition-all disabled:opacity-50"
            >
               {loading ? <div className="w-4 h-4 border-2 border-current border-t-transparent animate-spin rounded-full"></div> : <Download className="w-5 h-5" />}
            </button>
         </div>

         <div className="bg-slate-50 border border-slate-100 border-dashed rounded-[2rem] p-6 flex items-center justify-center">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Prev months available in archive</p>
         </div>
      </div>

      <div className="bg-blue-50/50 border border-blue-100 rounded-[2rem] p-8 space-y-4">
         <div className="flex items-center gap-3 text-blue-600">
            <TrendingUp className="w-5 h-5" />
            <h4 className="font-bold text-sm uppercase tracking-widest">Performance Insights</h4>
         </div>
         <p className="text-xs text-slate-600 leading-relaxed font-medium capitalize">
            Your attendance record is currently at <span className="text-blue-600 font-bold">88%</span>. Complete the remaining <span className="text-slate-800 font-bold">3 days</span> without delay to unlock the full efficiency bonus.
         </p>
      </div>
    </div>
  );
};

export default Salary;
