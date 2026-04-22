import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Users, MapPin, History, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'admin';

  const adminLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/logs', icon: ClipboardList, label: 'Logs' },
    { to: '/admin/users', icon: Users, label: 'Users' },
  ];

  const userLinks = [
    { to: '/attendance', icon: MapPin, label: 'Attendance' },
    { to: '/history', icon: History, label: 'History' },
  ];

  const links = isAdmin ? adminLinks : userLinks;

  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="hidden md:flex flex-col w-64 h-screen bg-white border-r border-slate-200 fixed left-0 top-0 p-8">
        <div className="mb-12 px-2">
          <h1 className="text-xl font-bold tracking-tight text-slate-800">
            Attendly <span className="text-blue-600 block text-[10px] uppercase tracking-widest font-semibold mt-1">Enterprise</span>
          </h1>
        </div>
        
        <div className="flex-1 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-slate-100 text-slate-900 font-bold'
                    : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
                }`
              }
            >
              <link.icon className="w-5 h-5" />
              <span className="text-sm tracking-tight">{link.label}</span>
            </NavLink>
          ))}
        </div>

        <div className="mt-auto pt-6 border-t border-slate-100 flex flex-col gap-4">
          <div className="px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Signed In As</p>
            <p className="text-xs font-bold text-slate-700 mt-1 truncate">{user?.name}</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-bold">Logout</span>
          </button>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 flex items-center justify-around z-50 px-2 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 transition-all duration-200 ${
                isActive ? 'text-blue-600' : 'text-neutral-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <link.icon className={`w-6 h-6 ${isActive ? 'scale-110' : ''}`} />
                <span className="text-[10px] font-medium uppercase tracking-wider">{link.label}</span>
              </>
            )}
          </NavLink>
        ))}
        {/* Mobile Log Out Icon */}
        <button onClick={logout} className="flex flex-col items-center gap-1 text-neutral-400">
           <LogOut className="w-6 h-6" />
           <span className="text-[10px] font-medium uppercase tracking-wider">Logout</span>
        </button>
      </nav>

      {/* Spacing for content */}
      <div className="hidden md:block w-64" />
    </>
  );
};

export default Navbar;
