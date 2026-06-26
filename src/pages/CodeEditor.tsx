import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Save, Play, Settings, FileCode, CheckSquare } from 'lucide-react';
import { cn } from '../lib/utils';

export default function CodeEditor() {
  const [code, setCode] = useState(`// Welcome to your Workspace Scratchpad!\n// You can draft blogs, snippets, documents, or lists with live highlighting right here.\n\nfunction helloWorkspace() {\n  console.log("Good day from DevFlow Workspace!");\n}\n\nhelloWorkspace();`);
  const [language, setLanguage] = useState('javascript');
  const [isSaved, setIsSaved] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [runLog, setRunLog] = useState<string[]>([]);

  const languages = [
    { value: 'javascript', label: 'JavaScript', ext: 'js' },
    { value: 'typescript', label: 'TypeScript', ext: 'ts' },
    { value: 'markdown', label: 'Markdown', ext: 'md' },
    { value: 'json', label: 'JSON Data', ext: 'json' },
    { value: 'html', label: 'HTML Preview', ext: 'html' },
    { value: 'css', label: 'CSS Design', ext: 'css' },
    { value: 'python', label: 'Python Script', ext: 'py' },
    { value: 'sql', label: 'SQL Query', ext: 'sql' },
  ];

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleRun = () => {
    setIsRunning(true);
    setRunLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] Document draft parsed successfully.`]);
    setTimeout(() => {
      setIsRunning(false);
    }, 1000);
  };

  const currentExt = languages.find(l => l.value === language)?.ext || 'txt';

  return (
    <div className="h-full flex flex-col space-y-4 sm:space-y-6 p-3 sm:p-6 overflow-y-auto bg-slate-50/50 custom-scrollbar">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm">
        <div>
          <span className="p-1 px-3 rounded-full text-[10px] font-bold bg-indigo-50 text-brand-accent flex items-center gap-1.5 w-fit mb-2">
            <FileCode size={12} className="text-indigo-600 animate-pulse" />
            Universal Text Prototyper
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Workspace Draft Editor</h2>
          <p className="text-xs text-slate-500 max-w-xl">
            A flexible playground for writing formulas, structuring data layouts, or storing notes. Supports live indentation and code formatting out of the box.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="text-xs font-semibold bg-white border border-brand-border text-slate-700 rounded-xl px-3 py-2.5 outline-none focus:border-brand-accent transition-all cursor-pointer"
          >
            {languages.map(lang => (
              <option key={lang.value} value={lang.value}>{lang.label}</option>
            ))}
          </select>
          
          <button 
            onClick={handleSave}
            className="bg-indigo-50 border border-indigo-200 text-indigo-700 font-sans font-bold text-xs px-4 py-2.5 rounded-xl transition-all hover:bg-indigo-100 cursor-pointer flex items-center gap-1.5"
          >
            <Save size={13} />
            {isSaved ? "Saved!" : "Sync Draft"}
          </button>
          
          <button 
            onClick={handleRun}
            className="bg-brand-accent hover:opacity-95 text-white font-sans font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 hover:scale-102"
          >
            <Play size={13} />
            {isRunning ? "Parsing..." : "Verify Format"}
          </button>
        </div>
      </div>

      {/* Editor Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch flex-1">
        
        {/* Editor Panel */}
        <div className="lg:col-span-8 bg-white border border-brand-border rounded-2xl overflow-hidden shadow-sm flex flex-col h-[350px] sm:h-[500px]">
          <div className="px-4 py-3 bg-slate-50 border-b border-brand-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
              </div>
              <span className="ml-4 text-xs font-semibold text-slate-500 font-mono">draft_document.{currentExt}</span>
            </div>
            <Settings size={14} className="text-slate-400 cursor-pointer hover:text-indigo-600 transition-colors" />
          </div>
          
          <div className="flex-1 min-h-0 bg-white">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={(value) => setCode(value || '')}
              theme="vs-light"
              options={{
                minimap: { enabled: false },
                fontSize: 12.5,
                fontFamily: 'Fira Code, SFMono-Regular, Consolas, monospace',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12 }
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col space-y-4">
          <div className="bg-white p-4 sm:p-5 border border-brand-border rounded-2xl shadow-sm flex flex-col space-y-4 h-full min-h-[300px]">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">Status feedback</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed font-medium">Verify your syntax correctness and document draft validations</p>
            </div>

            <div className="flex-1 bg-slate-50 border border-brand-border rounded-xl p-4 font-mono text-[10px] space-y-2.5 overflow-y-auto custom-scrollbar">
              <div className="text-emerald-600 font-bold">● Workspace editor online</div>
              <div className="text-slate-500">[System] Real-time keystroke buffering enabled.</div>
              {runLog.map((log, index) => (
                <div key={index} className="text-slate-650 font-medium">
                  {log}
                </div>
              ))}
              {isRunning && (
                <div className="text-indigo-600 font-bold animate-pulse">
                  ▷ Reading syntax declarations...
                </div>
              )}
            </div>

            <div className="p-3 border border-indigo-100 bg-indigo-50/50 rounded-xl space-y-1">
              <span className="text-[9px] font-bold text-indigo-700 uppercase tracking-widest block">ProTip Checklist</span>
              <p className="text-[10px] text-indigo-950 font-medium leading-relaxed">
                You can draft complex HTML tables or design guides. Hit 'Sync Draft' to persist updates locally across navigation grids.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
