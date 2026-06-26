import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Activity, 
  TrendingUp, 
  CheckCircle, 
  Calendar,
  Layers,
  ArrowRight,
  MessageSquare,
  Users,
  Smile
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { cn } from '../lib/utils';
import { 
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const taskTrends = [
  { day: 'Mon', completed: 18, created: 22, engagement: 85 },
  { day: 'Tue', completed: 24, created: 20, engagement: 90 },
  { day: 'Wed', completed: 32, created: 28, engagement: 95 },
  { day: 'Thu', completed: 28, created: 30, engagement: 87 },
  { day: 'Fri', completed: 35, created: 25, engagement: 98 },
  { day: 'Sat', completed: 15, created: 10, engagement: 60 },
  { day: 'Sun', completed: 20, created: 15, engagement: 72 },
];

const teamEfforts = [
  { name: 'Strategy', value: 35 },
  { name: 'Creative', value: 30 },
  { name: 'General Ops', value: 20 },
  { name: 'Customer Success', value: 15 },
];

const THEME_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981'];

export default function Dashboard() {
  const { user } = useAuth();
  const [greetTime, setGreetTime] = useState('Hello');
  const [newGoal, setNewGoal] = useState('');
  const [goals, setGoals] = useState<string[]>([
    "Review draft launch guidelines with the core team",
    "Finalize calendar milestones for Q3 campaign",
    "Welcome two new team members on the onboarding call"
  ]);

  useEffect(() => {
    const hrs = new Date().getHours();
    if (hrs < 12) setGreetTime('Good morning');
    else if (hrs < 18) setGreetTime('Good afternoon');
    else setGreetTime('Good evening');
  }, []);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.trim()) return;
    setGoals(prev => [...prev, newGoal.trim()]);
    setNewGoal('');
  };

  const handleRemoveGoal = (index: number) => {
    setGoals(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="h-full flex flex-col space-y-4 sm:space-y-6 p-3 sm:p-6 overflow-y-auto bg-slate-50/50 custom-scrollbar">
      
      {/* Friendly Human Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-brand-accent flex items-center gap-1">
              <Activity size={11} className="animate-pulse" />
              Welcome to Flow Workspace
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {greetTime}, {user?.displayName || 'Friend'}!
          </h2>
          <p className="text-xs text-slate-500 max-w-2xl">
            Here is your intuitive command hub. We've simplified all logs to help you monitor, construct, and complete tasks seamlessly—no technical experience required.
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-brand-border self-start md:self-auto">
          <div className="text-right">
            <p className="text-xs font-semibold text-slate-900">Today's Focus</p>
            <p className="text-[10px] text-slate-400">Steady & positive progress</p>
          </div>
          <div className="w-10 h-10 bg-brand-accent/10 text-brand-accent rounded-xl flex items-center justify-center font-bold text-sm">
            {goals.length}
          </div>
        </div>
      </div>

      {/* Grid of Friendly Growth Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Weekly Velocity', value: '98.2%', desc: 'Task completion rate', icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50/50' },
          { label: 'Active Projects', value: '8 Initiatives', desc: 'Sustained team efforts', icon: Layers, color: 'text-pink-600', bg: 'bg-pink-50/50' },
          { label: 'Group Focus Rate', value: '91%', desc: 'Collaborative alignment', icon: Users, color: 'text-amber-600', bg: 'bg-amber-50/50' },
          { label: 'Team Morale Boost', value: 'Excellent', desc: 'Vibe status checklist', icon: Smile, color: 'text-emerald-600', bg: 'bg-emerald-50/50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-sm flex items-start justify-between relative overflow-hidden group">
            <div className="space-y-1">
              <p className="text-[11px] sm:text-xs font-semibold text-slate-400">{stat.label}</p>
              <h4 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">{stat.value}</h4>
              <p className="text-[10px] text-slate-400">{stat.desc}</p>
            </div>
            <div className={cn("p-2 rounded-xl shrink-0", stat.bg)}>
              <stat.icon className={stat.color} size={18} />
            </div>
          </div>
        ))}
      </div>

      {/* Main Beautiful Body Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        
        {/* Left Interactive Side: Workspace Accomplishment Graph & Priority Target Board */}
        <div className="lg:col-span-7 flex flex-col space-y-4 sm:space-y-6">
          
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900 font-sans">Workspace Progress Stream</h3>
                <p className="text-[11px] text-slate-400">Weekly task throughput and community engagement metrics</p>
              </div>
              <span className="text-[10px] bg-slate-100 text-slate-600 py-1 px-2.5 rounded-full font-medium w-fit">Synced Live</span>
            </div>

            <div className="h-48 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={taskTrends}>
                  <defs>
                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec4899" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                  <YAxis tickLine={false} axisLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e8e5df', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Area type="monotone" name="Tasks Completed" dataKey="completed" stroke="#6366f1" fillOpacity={1} fill="url(#colorCompleted)" strokeWidth={2.5} />
                  <Area type="monotone" name="Ideas Added" dataKey="created" stroke="#ec4899" fillOpacity={1} fill="url(#colorCreated)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Friendly Shared Work Log (Replaced technical logs) */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm flex flex-col space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <MessageSquare size={16} className="text-brand-accent" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">Workplace Collaboration Log</h3>
                <p className="text-[11px] text-slate-400">Real shared milestones with everyone on your team</p>
              </div>
            </div>

            <div className="space-y-3.5 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
              {[
                { time: '10:45 AM', team: 'Creative', text: 'Sarah updated the brand design board and styling color presets' },
                { time: '09:30 AM', team: 'Management', text: 'David integrated the Q3 strategy slides and added milestones' },
                { time: '08:15 AM', team: 'Success', text: 'Welcome onboard to our new team dashboard view' },
                { time: 'Yesterday', team: 'Strategy', text: 'Task Board completed with 28 major shared customer tasks' },
                { time: '2 days ago', team: 'Marketing', text: 'Launched the collaborative news bulletin channel' }
              ].map((log, i) => (
                <div key={i} className="flex gap-3 text-xs items-start bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-medium bg-white px-2 py-0.5 rounded border border-slate-100 shrink-0">{log.time}</span>
                  <div className="flex-1">
                    <span className="font-semibold text-brand-accent mr-1.5">[{log.team}]</span>
                    <span className="text-slate-600">{log.text}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Columns: Target boards and allocations */}
        <div className="lg:col-span-5 flex flex-col space-y-4 sm:space-y-6">
          
          {/* Action Focus Goals - Highly Interactive */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm flex flex-col space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">My Team Milestones</h3>
              <p className="text-[11px] text-slate-400">Easily write and track day-to-day focus objectives</p>
            </div>

            <form onSubmit={handleAddGoal} className="flex gap-2">
              <input 
                type="text"
                value={newGoal}
                onChange={e => setNewGoal(e.target.value)}
                placeholder="What objective is next?"
                className="flex-1 px-3 py-2 bg-slate-50 border border-brand-border focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none rounded-xl text-xs text-slate-800 placeholder:text-slate-400 transition-all font-sans"
              />
              <button 
                type="submit"
                className="p-2.5 bg-brand-accent text-white rounded-xl hover:bg-opacity-90 active:scale-95 transition-all flex items-center justify-center cursor-pointer shadow-sm"
              >
                <Plus size={16} />
              </button>
            </form>

            <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar">
              {goals.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-brand-border rounded-xl">
                  <p className="text-xs text-slate-400">All objectives finished! Add a new goal above.</p>
                </div>
              ) : (
                goals.map((goal, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-100 hover:bg-slate-50/20 transition-all group">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle 
                        size={16} 
                        className="text-indigo-400 cursor-pointer hover:text-indigo-600 transition-colors shrink-0" 
                        onClick={() => handleRemoveGoal(index)}
                      />
                      <span className="text-xs text-slate-700 font-medium leading-relaxed">{goal}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Effort Allocation Analysis */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm flex flex-col">
            <h3 className="text-sm font-bold text-slate-900 mb-2">Resource & Effort allocation</h3>
            <p className="text-[11px] text-slate-400 mb-4">Focus streams distributed based on role milestones</p>
            
            <div className="h-44 flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={teamEfforts}
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {teamEfforts.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={THEME_COLORS[index % THEME_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute text-center">
                <span className="text-xs text-slate-400 font-medium block">Initiatives</span>
                <span className="text-lg font-bold text-slate-800">Steady</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              {teamEfforts.map((effort, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 p-2 rounded-xl">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{backgroundColor: THEME_COLORS[i % THEME_COLORS.length]}}></div>
                  <span className="font-semibold truncate">{effort.name}</span>
                  <span className="text-[10px] text-slate-400 ml-auto">{effort.value}%</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
