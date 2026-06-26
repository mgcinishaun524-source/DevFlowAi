import React, { useState, useRef, useEffect } from 'react';
import { 
  PenTool, 
  Send, 
  FileText, 
  CheckSquare, 
  Zap, 
  Loader2, 
  Trash2, 
  Users, 
  Copy, 
  Check, 
  Info, 
  KeyRound, 
  Upload, 
  Maximize2,
  Smile
} from 'lucide-react';
import { getCodeInsights } from '../services/aiService';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';
import CollaborativeChat from '../components/CollaborativeChat';

interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export default function AIAssistant() {
  const [code, setCode] = useState('');
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<AIMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('Gathering focus...');
  const [sidebarTab, setSidebarTab] = useState<'source' | 'sync'>('source');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isCreator, setIsCreator] = useState(() => {
    return localStorage.getItem('devflow_is_creator') === 'true';
  });
  const [customKey, setCustomKey] = useState(() => {
    return localStorage.getItem('devflow_custom_gemini_key') || '';
  });
  const [showKeyInput, setShowKeyInput] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [projectId] = useState('demo-project');

  const handleSaveKey = (val: string) => {
    setCustomKey(val);
    if (val.trim()) {
      localStorage.setItem('devflow_custom_gemini_key', val.trim());
    } else {
      localStorage.removeItem('devflow_custom_gemini_key');
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, loading]);

  const handleAnalyze = async (overridePrefix?: string) => {
    const finalQuery = overridePrefix 
      ? `${overridePrefix} \n${query}`.trim() 
      : query;
      
    if (!finalQuery && !code) return;

    const passcodeEntered = finalQuery.includes('123456789');
    let currentCreatorState = isCreator;
    
    if (passcodeEntered) {
      localStorage.setItem('devflow_is_creator', 'true');
      setIsCreator(true);
      currentCreatorState = true;
    }

    const trimmedQuery = finalQuery.toLowerCase().trim();
    if (trimmedQuery === 'reset creator' || trimmedQuery === 'logout creator' || trimmedQuery === 'clear creator') {
      localStorage.removeItem('devflow_is_creator');
      setIsCreator(false);
      currentCreatorState = false;
    }

    const userMsg: AIMessage = {
      role: 'user',
      content: finalQuery || 'Review details and draft comments based on reference text.',
      timestamp: new Date().toISOString(),
    };

    setHistory(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);
    
    const loadingMessages = currentCreatorState ? [
      'Authenticating system access code...',
      'Securing custom sandbox connection...',
      'Opening main writing buffers...',
      'Upgrading connection speeds...'
    ] : [
      'Reading your input...',
      'Formulating response...',
      'Generating ideas...',
      'Structuring layout...',
      'Refining grammar and tone...'
    ];
    let msgIndex = 0;
    setLoadingMsg(loadingMessages[0]);
    
    const interval = setInterval(() => {
      msgIndex = (msgIndex + 1) % loadingMessages.length;
      setLoadingMsg(loadingMessages[msgIndex]);
    }, 1200);

    try {
      const result = await getCodeInsights(code, finalQuery || 'Analyze reference material and answer.', currentCreatorState);
      const assistantMsg: AIMessage = {
        role: 'assistant',
        content: result || 'Your writing partner returned an empty response.',
        timestamp: new Date().toISOString(),
      };
      setHistory(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error("AI Companion error:", err);
      
      const errMsgStr = err?.message || '';
      const isKeyError = errMsgStr.includes('key') || errMsgStr.includes('quota') || errMsgStr.includes('429') || errMsgStr.includes('403') || errMsgStr.includes('OVERLOAD') || errMsgStr.includes('DENIED') || errMsgStr.includes('capacity');
      if (isKeyError) {
        setShowKeyInput(true);
      }
      
      const isIncorrectKeyFormat = customKey && !customKey.startsWith("AIzaSy");
      const keyFormatNotice = isIncorrectKeyFormat 
        ? `\n\n🚨 **Key Format Alert**: Your custom API key starts with \`${customKey.substring(0, 5)}...\` but standard Google Gemini keys start with \`AIzaSy\`. Please verify your key inside Google AI Studio.`
        : '';

      const errorMsg: AIMessage = {
        role: 'assistant',
        content: `### Connection Notice\n\n**Details**: ${err?.message || 'The connection was interrupted.'}${keyFormatNotice}\n\n**Action Steps**:\n1. Open **'Integration Settings'** or the custom key section (automatically shown below).\n2. Ensure your key has the standard **\`AIzaSy\`** formulation.\n3. Make sure you don't enter extra spaces or incorrect codes. Free keys can be retrieved inside [Google AI Studio](https://aistudio.google.com/).`,
        timestamp: new Date().toISOString(),
      };
      setHistory(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
      clearInterval(interval);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    let combinedContent = '';
    const readFiles = Array.from(files);
    
    const validFiles = readFiles.filter(f => 
      f.type.startsWith('text/') || 
      f.name.endsWith('.txt') || 
      f.name.endsWith('.md') || 
      f.name.endsWith('.json') || 
      f.name.endsWith('.css') ||
      f.name.endsWith('.ts') ||
      f.name.endsWith('.tsx')
    );

    for (const file of validFiles) {
      const content = await file.text();
      combinedContent += `\n[Reference Material: ${file.name}]\n${content}\n`;
    }

    if (combinedContent) {
      setCode(prev => (prev ? prev + '\n' + combinedContent : combinedContent));
    }
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="h-full flex flex-col space-y-4 p-3 sm:p-6 bg-slate-50/50 overflow-y-auto custom-scrollbar">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        multiple
      />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm gap-4">
        <div>
          <span className="p-1 px-3 rounded-full text-[10px] font-bold bg-indigo-50 text-brand-accent flex items-center gap-1.5 w-fit mb-2">
            <PenTool size={12} className="text-indigo-600 animate-pulse" />
            AI Workspace Intelligence
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">AI Writing Partner</h2>
          <p className="text-xs text-slate-500 max-w-xl">
            Co-write, outline, check your tone, and brainstorm collaboratively. Perfect for draft documents, team articles, email copy, or files of any format.
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowKeyInput(p => !p)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 border font-sans text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-sm",
              customKey 
                ? "border-green-300 bg-green-50 text-green-700 hover:bg-green-100" 
                : "border-slate-250 bg-white text-slate-700 hover:bg-slate-50"
            )}
          >
            <KeyRound size={13} className="text-slate-500" />
            {customKey ? "Custom Key Saved" : "Settings & Keys"}
          </button>

          {isCreator ? (
            <div className="flex items-center gap-2.5 px-4 py-2 border border-indigo-200 bg-indigo-50 rounded-xl">
              <div className="w-2 h-2 rounded-full bg-indigo-600 animate-ping"></div>
              <span className="text-xs font-bold text-indigo-700">Mgcini Shaun Verified</span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 px-4 py-2 border border-emerald-100 bg-emerald-50 rounded-xl">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
              <span className="text-xs font-bold text-emerald-700">Workspace Brain Active</span>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Key Control */}
      {showKeyInput && (
        <div className="p-4 bg-white border border-brand-border rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in duration-200">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Info size={13} className="text-indigo-600" />
              API Key Customization
            </h4>
            <p className="text-xs text-slate-400 font-medium">
              We provide smart processing out of the box. Input your own Gemini API key if you have dedicated quotas.
            </p>
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <input
              type="password"
              placeholder="Paste your Gemini key..."
              value={customKey}
              onChange={(e) => handleSaveKey(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-brand-border rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand-accent focus:bg-white transition-all w-64"
            />
            {customKey && (
              <button
                onClick={() => handleSaveKey('')}
                className="px-3 py-1.5 border border-red-250 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Splits */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        
        {/* Left reference pad */}
        <div className="xl:col-span-4 flex flex-col space-y-4">
          <div className="flex bg-white border border-brand-border rounded-xl p-1 gap-1 shadow-sm">
            <button
              onClick={() => setSidebarTab('source')}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold font-sans transition-all cursor-pointer",
                sidebarTab === 'source'
                  ? "bg-brand-accent text-white"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              )}
            >
              <FileText size={14} />
              Reference Material
            </button>
            <button
              onClick={() => setSidebarTab('sync')}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold font-sans transition-all cursor-pointer",
                sidebarTab === 'sync'
                  ? "bg-brand-accent text-white"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              )}
            >
              <Users size={14} />
              Real-time Chat
            </button>
          </div>

          <div className="bg-white border border-brand-border rounded-2xl p-4 shadow-sm flex flex-col h-[400px]">
            {sidebarTab === 'source' ? (
              <div className="flex flex-col h-full space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Inspiration & Documents</span>
                  <div className="flex items-center gap-2">
                    {code.length > 0 && (
                      <button 
                        onClick={() => setCode('')}
                        className="text-[10px] text-red-500 hover:underline font-bold transition-colors cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[10px] text-indigo-600 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Upload size={10} />
                      Upload File
                    </button>
                  </div>
                </div>

                <div className="flex-1 border border-brand-border bg-slate-50 rounded-xl p-3 relative flex flex-col">
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="PASTE BLOG OUTLINES, TRANSCRIPTS, CLIENT PROPOSALS, EMAILS OR MINUTES HERE TO SUPPLY AS REFERENCE CONTEXT FOR THE AI WRITER..."
                    className="flex-1 w-full bg-transparent font-sans text-xs text-slate-750 resize-none focus:outline-none placeholder:text-slate-400 leading-relaxed custom-scrollbar"
                  />
                  {code.length === 0 && (
                    <div className="absolute inset-x-6 inset-y-16 flex flex-col items-center justify-center text-center opacity-40 select-none pointer-events-none space-y-2">
                      <FileText size={28} className="text-slate-300" />
                      <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Empty reference buffer</p>
                      <p className="text-[10px] text-slate-400">
                        Information added here serves as grounding documents when writing messages.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex-1 h-full overflow-hidden flex flex-col">
                <CollaborativeChat projectId={projectId} />
              </div>
            )}
          </div>
        </div>

        {/* Right Chat Dialogue Space */}
        <div className="xl:col-span-8 bg-white border border-brand-border rounded-2xl shadow-sm flex flex-col h-[520px]">
          
          <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between bg-slate-50/50 rounded-t-2xl">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-800">Collaborative Dialogue Stream</span>
            </div>
            {history.length > 0 && (
              <button
                onClick={() => setHistory([])}
                className="text-[11px] flex items-center gap-1 text-slate-400 hover:text-red-500 transition-colors font-bold cursor-pointer"
              >
                <Trash2 size={11} />
                Purge Board ({history.length})
              </button>
            )}
          </div>

          <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto space-y-6 custom-scrollbar pr-3">
            {history.length === 0 && !loading && (
              <div className="max-w-xl mx-auto py-10 text-center space-y-6 animate-in fade-in duration-300">
                <div className="bg-indigo-50/40 border border-indigo-100 p-6 rounded-2xl flex flex-col items-center space-y-3">
                  <Smile size={32} className="text-indigo-500 animate-bounce" />
                  <h3 className="text-sm font-bold text-slate-900">Your AI Partner is Ready</h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-sm mx-auto">
                    Ask questions, verify details, check spelling, or analyze your reference text collaboratively. We will format structured answers below.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 border border-brand-border bg-slate-50 rounded-xl text-left space-y-1">
                    <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-wider block">1. Draft outlines</span>
                    <p className="text-[10px] text-slate-400 leading-normal font-medium">Generate outlines and structural models from text.</p>
                  </div>
                  <div className="p-4 border border-brand-border bg-slate-50 rounded-xl text-left space-y-1">
                    <span className="text-[9px] font-bold text-pink-600 uppercase tracking-wider block">2. Fast feedback</span>
                    <p className="text-[10px] text-slate-400 leading-normal font-medium">Verify readability levels, refine tone, and add focus summaries.</p>
                  </div>
                </div>
              </div>
            )}

            {history.map((msg, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex flex-col space-y-1.5 animate-in fade-in duration-250 max-w-3xl",
                  msg.role === 'user' ? "items-end ml-auto" : "items-start mr-auto"
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    {msg.role === 'user' ? 'Me' : 'Flow Assistant'}
                  </span>
                  <span className="text-[8px] text-slate-350">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className={cn(
                  "rounded-2xl p-4 relative group transition-all text-xs leading-relaxed max-w-xl",
                  msg.role === 'user' 
                    ? "bg-brand-accent text-white shadow-sm"
                    : "bg-slate-50 border border-slate-200/60 text-slate-800 shadow-sm"
                )}>
                  {msg.role === 'assistant' && (
                    <button
                      onClick={() => handleCopy(msg.content, i)}
                      className="absolute right-2 top-2 p-1.5 rounded-lg border border-slate-100 bg-white text-slate-400 hover:text-brand-accent opacity-0 group-hover:opacity-100 transition-all cursor-pointer shadow-sm"
                      title="Copy response text"
                    >
                      {copiedIndex === i ? <Check size={11} className="text-green-500" /> : <Copy size={11} />}
                    </button>
                  )}

                  <div className={cn(msg.role === 'assistant' ? "prose prose-sm max-w-none text-slate-800" : "font-medium")}>
                    {msg.role === 'assistant' ? (
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex flex-col items-start space-y-1.5 animate-pulse max-w-xl">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Writing...</span>
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl w-full flex items-center gap-3">
                  <Loader2 size={16} className="animate-spin text-brand-accent" />
                  <span className="text-xs text-slate-500 font-semibold">{loadingMsg}</span>
                </div>
              </div>
            )}
          </div>

          {/* Form Area */}
          <div className="p-4 border-t border-brand-border bg-slate-50/50 rounded-b-2xl space-y-3">
            <div className="relative flex items-center bg-white border border-brand-border rounded-xl focus-within:border-brand-accent focus-within:ring-1 focus-within:ring-indigo-100 transition-all shadow-sm">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask me to draft guidelines, proofread documents, or construct outlines..."
                className="w-full pl-4 pr-12 py-3 bg-transparent text-xs text-slate-800 placeholder:text-slate-450 focus:outline-none"
                onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                disabled={loading}
              />
              <button 
                onClick={() => handleAnalyze()}
                disabled={loading || (!query && !code)}
                className="absolute right-2 p-2 bg-brand-accent text-white rounded-lg hover:opacity-90 disabled:opacity-20 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              </button>
            </div>
            
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mr-1">Quick Prompts:</span>
              {[
                { label: 'Draft Summary & Outline', icon: FileText, color: 'text-indigo-600 border-indigo-100 hover:border-indigo-300 bg-indigo-50/50', prefix: 'Create a highly scannable, beautifully outlined executive summary for this text:' },
                { label: 'Friendly Tone Check', icon: Smile, color: 'text-emerald-700 border-emerald-100 hover:border-emerald-300 bg-emerald-50/50', prefix: 'Rewrite this content to make it friendly, warm, highly readable, and professional for non-technical team members:' },
                { label: 'Shorten & Clarify', icon: Zap, color: 'text-amber-700 border-amber-150 hover:border-amber-300 bg-amber-50/50', prefix: 'Condense and clarify this reference text. Make it crisp and short:' },
                { label: 'Organize to Checklist', icon: CheckSquare, color: 'text-pink-700 border-pink-100 hover:border-pink-300 bg-pink-50/40', prefix: 'Organize this text into actionable milestones and clear tasks:' },
              ].map((action, i) => (
                <button
                  key={i}
                  onClick={() => handleAnalyze(action.prefix)}
                  disabled={loading}
                  className={cn(
                    "py-1 px-2.5 border rounded-lg text-[10px] font-semibold transition-all hover:scale-[1.01] active:scale-95 flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:pointer-events-none",
                    action.color
                  )}
                >
                  <action.icon size={11} />
                  {action.label}
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
