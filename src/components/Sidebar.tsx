import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Trello, 
  Github, 
  PenTool, 
  Cpu,
  BarChart3, 
  Settings,
  LogOut,
  FileCode,
  Terminal,
  Download,
  Heart
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isSidebarOpen?: boolean;
  setIsSidebarOpen?: (open: boolean) => void;
}

export default function Sidebar({ activeTab, setActiveTab, isSidebarOpen, setIsSidebarOpen }: SidebarProps) {
  const { logout } = useAuth();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Workspace Hub', icon: LayoutDashboard },
    { id: 'kanban', label: 'Tasks & Projects', icon: Trello },
    { id: 'editor', label: 'Documents & Pad', icon: FileCode },
    { id: 'github', label: 'Connected Assets', icon: Github },
    { id: 'ai', label: 'AI Writing Partner', icon: PenTool },
    { id: 'ast', label: 'Offline AST Matrix', icon: Cpu },
    { id: 'analytics', label: 'Growth Insights', icon: BarChart3 },
    { id: 'vscode', label: 'Integration Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile background overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs z-30 md:hidden animate-in fade-in duration-200"
          onClick={() => setIsSidebarOpen && setIsSidebarOpen(false)}
        />
      )}
      
      <div className={cn(
        "fixed inset-y-0 left-0 w-64 bg-white border-r border-brand-border flex flex-col z-40 transition-transform duration-300 md:translate-x-0 md:relative md:flex h-full",
        isSidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center gap-3">
        <div className="w-9 h-9 bg-brand-accent rounded-xl flex items-center justify-center shadow-sm">
          <Terminal size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-slate-900 tracking-tight">DevFlow Workspace</h1>
          <p className="text-[10px] text-slate-400 font-medium">Smart Productivity</p>
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-1.5 mt-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 cursor-pointer",
              activeTab === item.id 
                ? "bg-brand-accent/10 text-brand-accent font-semibold" 
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            )}
          >
            <item.icon size={16} className={cn(activeTab === item.id ? "text-brand-accent" : "text-slate-400")} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-brand-border space-y-2 bg-slate-50/50">
        {deferredPrompt && (
          <button
            onClick={handleInstall}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-brand-accent bg-brand-accent/5 border border-brand-accent/20 hover:bg-brand-accent/10 transition-all cursor-pointer mb-2"
          >
            <Download size={14} />
            Download App
          </button>
        )}
        <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100">
          <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-600 mb-1 flex items-center gap-1.5">
            <Heart size={10} className="fill-emerald-600" />
            System Status
          </p>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-emerald-800">Operational & Steady</span>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </div>
    </>
  );
}
