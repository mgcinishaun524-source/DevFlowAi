import React, { useState } from 'react';
import { ExternalLink, Copy, Check, Terminal, ShieldCheck, Cpu, Globe } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function VSCodeLink() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const apiKey = "df_live_" + btoa(user?.uid || 'guest').substring(0, 24);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6 p-3 sm:p-6 overflow-y-auto bg-slate-50/50 custom-scrollbar">
      
      {/* Title Header */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm">
        <span className="p-1 px-3 rounded-full text-[10px] font-bold bg-indigo-50 text-brand-accent flex items-center gap-1.5 w-fit mb-2">
          <Terminal size={12} className="text-indigo-600 animate-pulse" />
          Seamless App Synchronizer
        </span>
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Desktop Extension Sync</h2>
        <p className="text-xs text-slate-500 max-w-xl">
          Connect your local editor environment with the DevFlow Workspace core to sync copy buffers, outlines, and notes.
        </p>
      </div>

      {/* Grid of Perks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 sm:p-5 border border-brand-border rounded-2xl shadow-sm space-y-3">
          <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
            <Globe size={18} />
          </div>
          <h3 className="font-sans font-bold text-slate-850 text-xs">Easy Sync</h3>
          <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Automatic synchronization between your local folders and this workspace.</p>
        </div>

        <div className="bg-white p-4 sm:p-5 border border-brand-border rounded-2xl shadow-sm space-y-3">
          <div className="w-9 h-9 bg-pink-50 rounded-xl flex items-center justify-center text-pink-600">
            <Cpu size={18} />
          </div>
          <h3 className="font-sans font-bold text-slate-850 text-xs">AI Workspace Link</h3>
          <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Access Gemini intelligence directly inside your local word-processor or editor.</p>
        </div>

        <div className="bg-white p-4 sm:p-5 border border-brand-border rounded-2xl shadow-sm space-y-3">
          <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
            <ShieldCheck size={18} />
          </div>
          <h3 className="font-sans font-bold text-slate-850 text-xs">Protected Tunnel</h3>
          <p className="text-[11px] text-slate-500 leading-relaxed font-medium">Secure local authentication prevents unauthorized access to your private workspace content.</p>
        </div>
      </div>

      {/* Setup Guide Panel */}
      <div className="bg-white p-4 sm:p-8 border border-brand-border rounded-2xl shadow-sm space-y-6">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Installation Steps</h3>
          <p className="text-xs text-slate-400">Follow this simple three-step walkthrough to get sync active.</p>
        </div>

        <div className="space-y-8">
          {/* Step 1 */}
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex-shrink-0 flex items-center justify-center font-bold text-xs text-indigo-700 font-sans">1</div>
            <div className="space-y-1 flex-1">
              <p className="font-sans font-bold text-slate-800 text-xs">Download Extension</p>
              <p className="text-[11px] text-slate-500 font-medium">Search for <span className="text-indigo-650 font-semibold font-mono">"DevFlow Workspace"</span> in the Extension Marketplace.</p>
              <button className="flex items-center gap-1 text-[11px] text-indigo-600 hover:underline font-bold mt-1.5 cursor-pointer">
                Visit VS Code Marketplace <ExternalLink size={11} />
              </button>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex-shrink-0 flex items-center justify-center font-bold text-xs text-indigo-700 font-sans">2</div>
            <div className="space-y-2 flex-1">
              <p className="font-sans font-bold text-slate-800 text-xs">Secure Authorization</p>
              <p className="text-[11px] text-slate-500 font-medium">Copy your unique system credentials to authorize the companion app.</p>
              
              <div className="flex items-center gap-2 bg-slate-55 border border-brand-border p-3 rounded-xl max-w-xl overflow-x-auto">
                <code className="flex-1 text-[10px] font-mono text-slate-700 overflow-hidden text-ellipsis select-all">
                  {apiKey}
                </code>
                <button 
                  onClick={copyToClipboard}
                  className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-indigo-600 cursor-pointer"
                >
                  {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-indigo-50 flex-shrink-0 flex items-center justify-center font-bold text-xs text-indigo-700 font-sans">3</div>
            <div className="space-y-2 flex-1">
              <p className="font-sans font-bold text-slate-800 text-xs">Run Live Command</p>
              <p className="text-[11px] text-slate-500 font-medium">Open your local project, open a dashboard terminal, and execute:</p>
              
              <div className="bg-slate-55 border border-brand-border p-3 rounded-xl max-w-xl flex items-center gap-2.5 overflow-x-auto">
                <Terminal size={13} className="text-slate-400 shrink-0" />
                <code className="text-[10px] font-mono text-slate-600">devflow link --workspace current-folders</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
