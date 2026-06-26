import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Bell, Search, CheckCircle2, Sun, Moon, Menu } from 'lucide-react';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export default function Navbar({ onToggleSidebar }: NavbarProps) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-14 bg-white/95 backdrop-blur-md border-b border-brand-border flex items-center justify-between px-4 md:px-8 z-10">
      <div className="flex items-center gap-4 md:gap-6 flex-1">
        <button 
          onClick={onToggleSidebar} 
          className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-50 md:hidden flex items-center justify-center transition-colors cursor-pointer"
          title="Toggle Navigation Menu"
        >
          <Menu size={18} />
        </button>

        <div className="hidden sm:flex items-center gap-1.5 text-slate-500 font-sans text-xs">
          <CheckCircle2 size={14} className="text-emerald-500 animate-pulse" />
          <span className="font-medium text-slate-600">Sync is active</span>
        </div>
        
        <div className="relative w-full sm:w-64 md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} strokeWidth={2.5} />
          <input 
            type="text" 
            placeholder="Search workspace..."
            className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-brand-border rounded-lg text-xs font-sans text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand-accent focus:bg-white transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 px-4 border-r border-brand-border h-14">
          <button 
            onClick={toggleTheme}
            className="relative text-slate-400 hover:text-brand-accent transition-colors cursor-pointer flex items-center justify-center p-2 rounded-lg hover:bg-slate-50"
            title="Toggle Light or Dark Aesthetic"
          >
            {theme === 'light' ? <Sun size={15} className="text-amber-500" /> : <Moon size={15} className="text-indigo-500" />}
          </button>
          <button className="relative text-slate-400 hover:text-brand-accent p-2 rounded-lg hover:bg-slate-50 transition-colors">
            <Bell size={15} />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-brand-accent-secondary rounded-full"></span>
          </button>
        </div>
        
        <div className="flex items-center gap-3 pl-2">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-slate-900 tracking-tight">{user?.displayName}</p>
            <p className="text-[9px] font-sans text-slate-400">Team Member</p>
          </div>
          <div className="relative">
            <img 
              src={user?.photoURL || `https://ui-avatars.com/api/?name=${user?.displayName}&background=f1f5f9&color=4f46e5`} 
              alt="Profile" 
              className="w-8 h-8 rounded-full border border-brand-border p-0.5 object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></div>
          </div>
        </div>
      </div>
    </header>
  );
}
