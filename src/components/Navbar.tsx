import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Users, MapPin, History, LogOut, IndianRupee } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isManager = user?.role === 'manager';

  const adminLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/logs', icon: ClipboardList, label: 'Logs' },
    { to: '/admin/users', icon: Users, label: 'Users' },
  ];

  const managerLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/logs', icon: ClipboardList, label: 'Logs' },
  ];

  const userLinks = [
    { to: '/attendance', icon: MapPin, label: 'Attendance' },
    { to: '/history', icon: History, label: 'History' },
    { to: '/salary', icon: IndianRupee, label: 'Salary' },
  ];

  const links = isAdmin ? adminLinks : (isManager ? managerLinks : userLinks);

  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="hidden md:flex flex-col w-72 h-screen bg-white border-r border-slate-200 fixed left-0 top-0 p-10">
        <div className="mb-12 px-2">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/20">A</div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 leading-none">
              Attendly <span className="text-blue-600 block text-[9px] uppercase tracking-[0.2em] font-black mt-1">Enterprise Core</span>
            </h1>
          </motion.div>
        </div>
        
        <div className="flex-1 space-y-2">
          {links.map((link, idx) => (
            <motion.div
              key={link.to}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-5 py-4 rounded-[1.25rem] transition-all duration-300 group ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20 font-bold'
                      : 'text-slate-400 hover:bg-slate-50 hover:text-slate-800'
                  }`
                }
              >
                <link.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-sm tracking-tight">{link.label}</span>
              </NavLink>
            </motion.div>
          ))}
        </div>

        <div className="mt-auto pt-8 border-t border-slate-50">
          <div className="bg-slate-50 rounded-[1.5rem] p-5 mb-6 border border-slate-100/50">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Authenticated user</p>
            <p className="text-sm font-bold text-slate-800 truncate">{user?.name}</p>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-[1.25rem] bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-red-600 hover:border-red-500 transition-all duration-300 group shadow-lg shadow-black/5"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-bold tracking-tight">System Logout</span>
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <div className="md:hidden">
        {/* Mobile App Bar */}
        <header className="fixed top-0 left-0 right-0 h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 z-40 px-6 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-500/20">A</div>
              <span className="font-bold text-slate-800 tracking-tighter text-lg uppercase">Core</span>
           </div>
           <button 
             onClick={logout}
             className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 active:scale-95 active:bg-red-50 active:text-red-600 transition-all"
           >
              <LogOut className="w-5 h-5" />
           </button>
        </header>

        {/* Mobile Floating Bottom Nav */}
        <nav className="fixed bottom-6 left-6 right-6 h-20 bg-slate-950/90 backdrop-blur-2xl rounded-[2.5rem] border border-white/10 z-50 px-4 flex items-center justify-around shadow-2xl shadow-blue-600/10">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300 active:scale-90 ${
                  isActive ? 'text-white' : 'text-slate-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div 
                      layoutId="activeNav"
                      className="absolute -top-1 w-1 h-1 bg-blue-500 rounded-full shadow-[0_0_10px_#3b82f6]"
                    />
                  )}
                  <div className={`transition-all duration-300 ${isActive ? 'scale-125' : ''}`}>
                    <link.icon className="w-6 h-6" />
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-[0.15em] mt-1.5 transition-opacity ${isActive ? 'opacity-100' : 'opacity-40'}`}>
                    {link.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        {/* Spacing for mobile app bar */}
        <div className="h-20" />
      </div>

      {/* Spacing for desktop sidebar */}
      <div className="hidden md:block w-72" />
    </>
  );
};

export default Navbar;
