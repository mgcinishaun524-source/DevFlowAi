import React, { useState } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  FileText, 
  CheckCircle, 
  Zap, 
  Download, 
  Check, 
  Smile, 
  Share2 
} from 'lucide-react';

const commitData = [
  { name: 'Week 1', completed: 45, ideas: 12 },
  { name: 'Week 2', completed: 52, ideas: 18 },
  { name: 'Week 3', completed: 38, ideas: 25 },
  { name: 'Week 4', completed: 65, ideas: 15 },
  { name: 'Week 5', completed: 48, ideas: 22 },
  { name: 'Week 6', completed: 72, ideas: 30 },
];

const effortData = [
  { name: 'Product Marketing', value: 45 },
  { name: 'Creative Design', value: 25 },
  { name: 'Content Strategy', value: 15 },
  { name: 'Community Care', value: 10 },
  { name: 'Administration', value: 5 },
];

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#cbd5e1'];

export default function Analytics() {
  const [velocityNotif, setVelocityNotif] = useState<string | null>(null);

  const handleRecalculate = () => {
    setVelocityNotif("Calculating fresh work rates...");
    setTimeout(() => {
      setVelocityNotif("Success! Team velocity recalculated. Flow speed is matching peak performance levels.");
    }, 1200);
  };

  const handleDownload = () => {
    const data = JSON.stringify({ metrics: commitData, efforts: effortData, generatedAt: new Date().toISOString() });
    const blob = new Blob([data], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `workspace_performance_matrix_${Date.now()}.json`;
    link.click();
  };

  return (
    <div className="h-full flex flex-col space-y-4 sm:space-y-6 p-3 sm:p-6 overflow-y-auto bg-slate-50/50 custom-scrollbar">
      
      {/* Dynamic Toast Alert Notification */}
      {velocityNotif && (
        <div className="bg-white border-l-4 border-indigo-500 p-4 rounded-xl shadow-md border border-brand-border flex items-start gap-3 animate-in slide-in-from-top-3">
          <CheckCircle className="text-indigo-600 mt-0.5 shrink-0" size={16} />
          <div className="flex-1">
            <p className="text-xs font-semibold text-slate-800">Workspace Calculator</p>
            <p className="text-[11px] text-slate-500 font-medium">{velocityNotif}</p>
          </div>
          <button 
            onClick={() => setVelocityNotif(null)} 
            className="text-[10px] text-slate-400 hover:text-slate-600 font-bold px-1.5"
          >
            ×
          </button>
        </div>
      )}

      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm">
        <div>
          <span className="p-1 px-3 rounded-full text-[10px] font-bold bg-indigo-50 text-brand-accent flex items-center gap-1.5 w-fit mb-2">
            <TrendingUp size={12} className="text-indigo-600 animate-pulse" />
            Performance & Insights
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Intelligence & Metrics Matrix</h2>
          <p className="text-xs text-slate-500 max-w-xl">
            Understand how energy is being spent across categories. Review completion velocities, resource allocation models, and weekly improvements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleRecalculate}
            className="bg-indigo-50 border border-indigo-250 hover:bg-indigo-100 text-indigo-700 font-sans font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 hover:scale-102"
          >
            <Zap size={13} className="text-indigo-600" />
            Recalculate Speed
          </button>
          
          <button 
            onClick={handleDownload}
            className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-sans font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Download size={13} />
            Download Summary
          </button>
        </div>
      </div>

      {/* Simple Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Completed Elements', value: '1,284', icon: CheckCircle, trend: '+12%', color: 'text-indigo-600', bg: 'bg-indigo-50/50' },
          { label: 'Contributors', value: '8 Partners', icon: Users, trend: 'Optimal', color: 'text-emerald-600', bg: 'bg-emerald-50/50' },
          { label: 'Saved Milestones', value: '156 Guides', icon: FileText, trend: '+24%', color: 'text-pink-600', bg: 'bg-pink-50/50' },
          { label: 'Team Velocity', value: '4.8x rate', icon: TrendingUp, trend: '+8%', color: 'text-amber-600', bg: 'bg-emerald-50/50 font-sans' }, // Fallback bg standardizing
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 sm:p-5 rounded-2xl border border-brand-border shadow-sm flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-400">{stat.label}</p>
              <h4 className="text-xl font-bold text-slate-900 tracking-tight">{stat.value}</h4>
              <span className="text-[10px] bg-slate-100 py-0.5 px-2 rounded-full font-bold text-slate-500 w-fit block mt-1">
                {stat.trend}
              </span>
            </div>
            <div className={`p-2 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon size={16} />
            </div>
          </div>
        ))}
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        
        {/* Line Chart */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm flex flex-col h-[350px]">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Weekly Output Flow</h3>
            <p className="text-[11px] text-slate-400">Comparing complete initiatives against newly proposed goals</p>
          </div>
          
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={commitData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)'}}
                  itemStyle={{fontSize: '12px'}}
                />
                <Legend iconType="circle" wrapperStyle={{fontSize: '11px', textTransform: 'capitalize', fontFamily: 'sans-serif', fontWeight: 600}} />
                <Line type="monotone" name="Milestones Done" dataKey="completed" stroke="#6366f1" strokeWidth={3} dot={{r: 4, fill: '#6366f1'}} activeDot={{r: 6}} />
                <Line type="monotone" name="Ideas Recorded" dataKey="ideas" stroke="#ec4899" strokeWidth={3} dot={{r: 4, fill: '#ec4899'}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm flex flex-col h-[350px]">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Effort Distribution Map</h3>
            <p className="text-[11px] text-slate-400">Total collaborative energy aligned across the business model</p>
          </div>

          <div className="flex-1 min-h-0 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={effortData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {effortData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)'}}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{fontSize: '11px', fontFamily: 'sans-serif', fontWeight: 600}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
