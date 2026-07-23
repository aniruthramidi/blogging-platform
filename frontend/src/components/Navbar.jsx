import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, LogIn, UserPlus, LogOut, Activity, Feather, Sparkles } from 'lucide-react';
import { api } from '../services/api';

export const Navbar = ({ onOpenAuth, onOpenCreatePost }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [health, setHealth] = useState(null);

  useEffect(() => {
    const checkHealth = () => {
      api.getHealth()
        .then(res => setHealth(res))
        .catch(() => setHealth({ status: 'DOWN' }));
    };
    checkHealth();
    const interval = setInterval(checkHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full glass-card border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Feather className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
              DevLog <Sparkles className="h-4 w-4 text-indigo-400" />
            </span>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <span>Node.js Best Practices Architecture</span>
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          
          {/* Server Health Badge */}
          {health && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-slate-900 border border-slate-800 text-slate-300">
              <span className={`h-2 w-2 rounded-full ${health.status === 'UP' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
              <Activity className="h-3.5 w-3.5 text-slate-400" />
              <span>Backend {health.status === 'UP' ? 'Healthy' : 'Connecting'}</span>
            </div>
          )}

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <button
                onClick={onOpenCreatePost}
                className="gradient-btn px-4 py-2 rounded-xl text-sm font-semibold text-white flex items-center gap-2 shadow-lg shadow-indigo-600/20"
              >
                <PlusCircle className="h-4 w-4" />
                <span>New Post</span>
              </button>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
                <div className="h-7 w-7 rounded-lg bg-indigo-900/60 border border-indigo-700/50 flex items-center justify-center font-bold text-xs text-indigo-300">
                  {user?.username?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-slate-200 hidden sm:inline">{user?.username}</span>
                <button
                  onClick={logout}
                  title="Logout"
                  className="p-1 text-slate-400 hover:text-rose-400 transition-colors ml-1"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-900 transition-all flex items-center gap-1.5"
              >
                <LogIn className="h-4 w-4" />
                <span>Log In</span>
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="gradient-btn px-4 py-2 rounded-xl text-sm font-semibold text-white flex items-center gap-1.5"
              >
                <UserPlus className="h-4 w-4" />
                <span>Sign Up</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
