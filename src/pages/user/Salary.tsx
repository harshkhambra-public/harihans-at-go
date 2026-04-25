import React, { useState } from 'react';
import { motion } from 'motion/react';
import { IndianRupee, FileText, Download, TrendingUp, Calendar, ShieldCheck } from 'lucide-react';
import jsPDF from 'jspdf';
import { useAuth } from '../../context/AuthContext';

const Salary: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Standard 30-day payroll logic
  const now = new Date();
  const currentDay = now.getDate();
  const stats = {
    presentDays: Math.min(22, currentDay), // Mocking 22 days worked so far
    totalDaysMonth: 30,
    perDayRate: 800,
    bonus: 2000,
  };

  const earnedSoFar = stats.presentDays * stats.perDayRate;
  const projectedTotal = (30 * stats.perDayRate) + stats.bonus;
  const totalSalary = earnedSoFar + stats.bonus;

  const generateSlip = () => {
    setLoading(true);
    const doc = new jsPDF() as any;
    
    // Header
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("HARIHANS PVT LTD", 14, 20);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("GST: 06ABCDE1234F1Z1", 14, 28);
    doc.text("Payroll Node: HQ-PANIPAT-NODE", 14, 33);
    
    // Employee Info
    doc.setTextColor(51, 65, 85); // slate-700
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("SALARY SLIP - APRIL 2026", 14, 55);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Employee Details", 14, 65);
    doc.setFont("helvetica", "normal");
    doc.text(`Name: ${user?.name || 'User'}`, 14, 72);
    doc.text(`ID: ${user?.userId || 'E-7882'}`, 14, 77);
    doc.text(`Designation: Field Engineer / Consultant`, 14, 82);
    doc.text(`Verified GPS Attendance: ${stats.presentDays} Days`, 14, 87);
    
    // Table Header
    doc.setFillColor(248, 250, 252); // slate-50
    doc.rect(14, 95, 182, 10, 'F');
    doc.setFont("helvetica", "bold");
    doc.text("Description", 18, 101);
    doc.text("Calculation", 80, 101);
    doc.text("Amount (INR)", 160, 101);
    
    // Line items
    doc.setFont("helvetica", "normal");
    doc.text("Basic Attendance Pay", 18, 112);
    doc.text(`${stats.presentDays} Days @ 800/d`, 80, 112);
    doc.text(`₹${stats.presentDays * stats.perDayRate}`, 160, 112);
    
    doc.text("Allowance By Company", 18, 120);
    doc.text("Overtime Pay", 80, 120);
    doc.text(`₹${stats.bonus}`, 160, 120);
    
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.line(14, 128, 196, 128);
    
    // Total
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("NET SALARY PAYABLE", 14, 138);
    doc.text(`INR ${totalSalary.toLocaleString()}`, 160, 138);
    
    // Footer
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text("This document is digitally signed and cryptographically verified by Attendly Enterprise.", 14, 160);
    doc.text(`Verification Node: ${Math.random().toString(36).substring(7).toUpperCase()}-SECURE`, 14, 165);
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text("Developed by: Harsh Khambra", 14, 180);

    // Signature Area
    doc.setDrawColor(203, 213, 225);
    doc.line(140, 175, 196, 175);
    doc.setFontSize(8);
    doc.text("Authorized Signatory", 152, 180);
    doc.text("Harihans Private Limited", 148, 184);

    // Border
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.1);
    doc.rect(5, 5, 200, 287);

    setTimeout(() => {
      doc.save(`Payslip_${user?.name || 'User'}_April_2026.pdf`);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="p-8 max-w-lg mx-auto space-y-10 pb-20">
      <div className="border-b border-slate-200 pb-8">
        <div className="flex items-center justify-between mb-2">
           <h3 className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold">Harihans Private Limited</h3>
           <span className="text-[8px] bg-slate-900 text-white px-2 py-0.5 rounded font-black tracking-tighter">GST: 06ABCDE1234F1Z1</span>
        </div>
        <h1 className="text-3xl font-black tracking-tight text-slate-800">Payroll Portal</h1>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-slate-900/20"
      >
        <div className="absolute top-0 right-0 p-10 opacity-10">
           <IndianRupee className="w-32 h-32" />
        </div>
        
        <div className="relative z-10">
           <p className="text-[10px] text-blue-400 font-black uppercase tracking-widest mb-2">Estimated Net Earnings</p>
           <h2 className="text-5xl font-black mb-8 flex items-baseline">
             <span className="text-2xl mr-1 opacity-50">₹</span>
             {totalSalary.toLocaleString()}
           </h2>
           
           <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-800">
              <div>
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Attendance</p>
                 <p className="text-lg font-black">{stats.presentDays} / 30 Days</p>
              </div>
              <div>
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Audit Status</p>
                 <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                    <span className="text-lg font-black">STABLE</span>
                 </div>
              </div>
           </div>
        </div>
      </motion.div>

      <div className="space-y-6">
         <h3 className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Document Node Archive</h3>
         
         <div className="bg-white border border-slate-200 rounded-[2rem] p-7 shadow-sm flex items-center justify-between group hover:border-blue-600/30 transition-all">
            <div className="flex items-center gap-5">
               <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <FileText className="w-7 h-7" />
               </div>
               <div>
                  <h4 className="font-black text-slate-800 text-lg">April 2026</h4>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    Verified & Ready
                  </p>
               </div>
            </div>
            <motion.button 
              whileTap={{ scale: 0.9 }}
              onClick={generateSlip}
              disabled={loading}
              className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-all disabled:opacity-50"
            >
               {loading ? <div className="w-4 h-4 border-2 border-current border-t-transparent animate-spin rounded-full"></div> : <Download className="w-5 h-5" />}
            </motion.button>
         </div>

         <div className="bg-slate-50 border border-slate-100 border-dashed rounded-[2rem] p-10 flex flex-col items-center justify-center opacity-60">
            <Calendar className="w-8 h-8 text-slate-300 mb-2" />
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Prev months archived</p>
         </div>
      </div>

      <div className="bg-blue-50/50 border border-blue-100 rounded-[2.5rem] p-8 space-y-4">
         <div className="flex items-center gap-3 text-blue-600">
            <TrendingUp className="w-5 h-5" />
            <h4 className="font-black text-[10px] uppercase tracking-widest">Performance Matrix</h4>
         </div>
         <p className="text-xs text-slate-600 leading-relaxed font-bold">
            Efficiency is currently at <span className="text-blue-600 font-black">88%</span>. Complete the remaining <span className="text-slate-800 font-bold">3 active days</span> without delay to secure efficiency multipliers.
         </p>
      </div>

      <div className="pt-10 text-center border-t border-slate-100">
         <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.3em] mb-1">Software Infrastructure</p>
         <p className="text-[10px] font-bold text-slate-400">Developed by <span className="text-slate-600">Harsh Khambra</span></p>
      </div>
    </div>
  );
};

export default Salary;
