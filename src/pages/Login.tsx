import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import api from '../lib/api';
import { motion } from 'motion/react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/login', { email, password });
      login(response.data.token, response.data.user);
      const isPrivileged = response.data.user.role === 'admin' || response.data.user.role === 'manager';
      navigate(isPrivileged ? '/admin' : '/attendance');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-[2.5rem] p-10 border border-slate-200/60 shadow-[0_4px_25px_rgba(0,0,0,0.02)]">
          <div className="mb-12 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">
              Attendly <span className="text-blue-600">Enterprise</span>
            </h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold mt-2">Mobile-First Attendance Architecture</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="Employee Email"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-blue-500/10 focus:border-blue-600 transition-all outline-none font-medium text-slate-700"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="Secure Password"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-blue-500/10 focus:border-blue-600 transition-all outline-none font-medium text-slate-700"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-red-600 text-[11px] font-bold uppercase tracking-wider bg-red-50 p-4 rounded-2xl text-center border border-red-100"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4.5 rounded-full transition-all flex items-center justify-center gap-2 group disabled:opacity-70 shadow-lg shadow-blue-500/20"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span className="uppercase tracking-widest text-sm">Security Sign In</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <footer className="mt-12 pt-8 border-t border-slate-50">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                 <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[7px] text-slate-400 font-black uppercase mb-1">Admin Demo</p>
                    <p className="text-[9px] font-black text-slate-600 truncate">admin@attendly.com</p>
                 </div>
                 <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[7px] text-slate-400 font-black uppercase mb-1">Manager Demo</p>
                    <p className="text-[9px] font-black text-slate-600 truncate">manager@attendly.com</p>
                 </div>
              </div>
              <div className="flex flex-col gap-3 text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
                 <div className="flex justify-between items-center">
                    <span>Environment</span>
                    <span className="text-blue-600">PRODUCTION_STABLE</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span>Auth Method</span>
                    <span>JWT_SECURE</span>
                 </div>
              </div>
            </div>
          </footer>
        </div>
      </motion.div>
    </div>
  );
};


export default Login;
