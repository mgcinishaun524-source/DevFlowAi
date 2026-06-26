import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Cpu, 
  AlertTriangle, 
  FileCode, 
  Zap, 
  Layers, 
  RefreshCw, 
  Play, 
  CheckCircle2, 
  Brackets, 
  Code, 
  HelpCircle,
  ChevronRight,
  ChevronDown,
  Info,
  Sliders,
  Sparkles,
  Search,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { tokenize, ASTParser, analyzeAST, ASTNode, Token } from '../utils/astParser';

const CODE_PRESETS = {
  basicVar: `// Standard variable declarations
const username = "CyberOperator";
let isOnline = true;
var systemPort = 3000;`,

  reactComponent: `// Live React component parser example
import React, { useState } from 'react';

const NeuralCommand = ({ status }) => {
  const [active, setActive] = useState(true);
  
  const toggleStatus = () => {
    setActive(prev => !prev);
  };

  return (
    <div className="neural-node">
      <h1>Status Matrix</h1>
      <button onClick={toggleStatus}>
        Execute Pulse
      </button>
    </div>
  );
};`,

  complexLogic: `// Deep nesting branch heuristics
function processTransaction(account, amount) {
  if (account.isActive) {
    if (amount > 0) {
      if (account.balance >= amount) {
        account.balance -= amount;
        console.log("Transaction executed successfully");
        return true;
      } else {
        console.log("Insufficient balance error");
      }
    } else {
      console.log("Invalid amount specified");
    }
  } else {
    console.log("Account is currently locked");
  }
  return false;
}`,

  asyncClass: `// Async class syntax definition
class CyberConnector extends Connector {
  static version = "1.0.4";
  
  constructor(endpoint) {
    super();
    this.endpoint = endpoint;
  }

  async pulse(payload) {
    try {
      const response = await fetch(this.endpoint);
      const data = await response.json();
      return data;
    } catch (err) {
      console.log("Pulse connection failure: " + err);
    }
  }
}`
};

export default function ASTMatrix() {
  const [code, setCode] = useState(CODE_PRESETS.reactComponent);
  const [selectedPreset, setSelectedPreset] = useState<keyof typeof CODE_PRESETS>('reactComponent');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'tree' | 'graph'>('tree');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [lineHighlightRange, setLineHighlightRange] = useState<{ start: number; end: number } | null>(null);

  // Parse state
  const parseResult = useMemo(() => {
    try {
      const tokens = tokenize(code);
      const parser = new ASTParser(tokens, code);
      const rootNode = parser.parse();
      const { metrics, issues } = analyzeAST(rootNode, tokens, code);
      return { rootNode, tokens, metrics, issues, error: null };
    } catch (err: any) {
      return { 
        rootNode: null, 
        tokens: [], 
        metrics: {
          totalLines: 0,
          totalTokens: 0,
          cognitiveComplexity: 0,
          maintainabilityIndex: 100,
          declarationsCount: { functions: 0, classes: 0, variables: 0, imports: 0 }
        }, 
        issues: [], 
        error: err?.message || 'Lexical scanning failure.' 
      };
    }
  }, [code]);

  const selectPreset = (key: keyof typeof CODE_PRESETS) => {
    setSelectedPreset(key);
    setCode(CODE_PRESETS[key]);
    setSelectedNodeId(null);
    setLineHighlightRange(null);
  };

  const highlightNodeCode = (node: ASTNode | null) => {
    if (!node) {
      setLineHighlightRange(null);
      return;
    }
    setLineHighlightRange({
      start: node.loc.start.line,
      end: node.loc.end.line
    });
  };

  const handleNodeClick = (node: ASTNode) => {
    setSelectedNodeId(node.id === selectedNodeId ? null : node.id);
    highlightNodeCode(node.id === selectedNodeId ? null : node);
  };

  // Node Type colors
  const getNodeColor = (type: string) => {
    switch (type) {
      case 'Program': return 'text-slate-400 border-slate-300';
      case 'ImportDeclaration': return 'text-pink-500 border-pink-200 bg-pink-50/50';
      case 'FunctionDeclaration':
      case 'ArrowFunctionDeclaration':
      case 'ArrowFunctionExpression':
      case 'MethodDefinition':
        return 'text-cyan-500 border-cyan-200 bg-cyan-50/50';
      case 'ClassDeclaration': return 'text-purple-600 border-purple-200 bg-purple-50/50';
      case 'VariableDeclaration': return 'text-emerald-500 border-emerald-200 bg-emerald-50/50';
      case 'IfStatement':
      case 'ForStatement':
      case 'WhileStatement':
        return 'text-amber-500 border-amber-200 bg-amber-50/50';
      case 'ReturnStatement': return 'text-rose-500 border-rose-200 bg-rose-50/50';
      default: return 'text-slate-600 border-slate-200 bg-slate-50/30';
    }
  };

  // Recursive tree renderer
  interface TreeItemProps {
    node: ASTNode;
    depth: number;
  }

  const ASTTreeItem = ({ node, depth }: TreeItemProps) => {
    const [expanded, setExpanded] = useState(true);
    const hasChildren = node.children && node.children.length > 0;
    const isSelected = selectedNodeId === node.id;
    const isHovered = hoveredNodeId === node.id;

    // Filters node names based on search query
    const matchesSearch = searchQuery 
      ? (node.type.toLowerCase().includes(searchQuery.toLowerCase()) || 
         (node.name && node.name.toLowerCase().includes(searchQuery.toLowerCase())))
      : true;

    return (
      <div className={`pl-4 select-none ${matchesSearch ? 'opacity-100' : 'opacity-35 transition-opacity'}`}>
        <div 
          className={`flex items-center py-1.5 px-2.5 rounded-lg border text-xs font-mono my-0.5 cursor-pointer transition-all ${
            isSelected 
              ? 'bg-cyan-500/10 border-cyan-500 text-cyan-600 font-semibold shadow-sm' 
              : isHovered
              ? 'bg-slate-50 border-slate-300'
              : 'border-transparent text-slate-700 hover:bg-slate-50/70'
          }`}
          onClick={() => handleNodeClick(node)}
          onMouseEnter={() => setHoveredNodeId(node.id)}
          onMouseLeave={() => setHoveredNodeId(null)}
        >
          {hasChildren ? (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
              className="mr-1.5 text-slate-400 hover:text-slate-600 focus:outline-none"
            >
              {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          ) : (
            <span className="w-5" />
          )}

          <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider mr-2 border ${getNodeColor(node.type)}`}>
            {node.type.replace('Declaration', '').replace('Statement', '').replace('Expression', '')}
          </span>

          <span className="text-slate-900 font-medium font-sans">
            {node.name || (node.details?.variableName) || (node.type === 'Program' ? 'Global Scope' : '')}
          </span>

          {node.value && (
            <span className="text-slate-400 ml-2 italic truncate max-w-[120px]">
              "{node.value}"
            </span>
          )}

          <span className="text-[10px] text-slate-400 font-mono ml-auto">
            L{node.loc.start.line}:{node.loc.start.column}
          </span>
        </div>

        {hasChildren && expanded && (
          <div className="border-l border-dashed border-slate-200 ml-2">
            {node.children.map((childNode) => (
              <ASTTreeItem key={childNode.id} node={childNode} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  // Dynamic SVG Graph Tree Visualizer
  const renderSVGGraph = () => {
    if (!parseResult.rootNode) return null;

    // Flatten tree nodes with simple positions
    const treeNodesList: { id: string; name: string; type: string; x: number; y: number; node: ASTNode }[] = [];
    const treeConnections: { fromX: number; fromY: number; toX: number; toY: number; id: string }[] = [];

    let currentX = 50;
    const computePositions = (node: ASTNode, depth = 0, parentPos?: { x: number; y: number }) => {
      const nodeX = currentX;
      const nodeY = 40 + depth * 75;
      
      treeNodesList.push({
        id: node.id,
        name: node.name || node.details?.variableName || node.type.replace('Statement', '').replace('Declaration', ''),
        type: node.type,
        x: nodeX,
        y: nodeY,
        node
      });

      if (parentPos) {
        treeConnections.push({
          fromX: parentPos.x,
          fromY: parentPos.y,
          toX: nodeX,
          toY: nodeY,
          id: `${node.id}_conn`
        });
      }

      currentX += 135;

      if (node.children && node.children.length > 0) {
        node.children.forEach(child => computePositions(child, depth + 1, { x: nodeX, y: nodeY }));
      }
    };

    computePositions(parseResult.rootNode);

    return (
      <div className="relative w-full h-[450px] overflow-auto border border-brand-border bg-slate-900 rounded-xl cyber-grid custom-scrollbar">
        <div className="absolute top-3 left-3 bg-slate-950/80 border border-brand-accent/20 px-2.5 py-1.5 rounded text-[10px] font-mono text-brand-accent tracking-widest uppercase flex items-center gap-1.5 z-10 shadow-lg">
          <Cpu size={12} className="animate-pulse" />
          Interactive AST Blueprint Flowchart
        </div>

        <svg className="absolute top-0 left-0" width={Math.max(currentX + 100, 800)} height={550}>
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="15" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#06b6d4" />
            </marker>
          </defs>

          {/* Render Connection Lines */}
          {treeConnections.map((conn) => {
            const isHovered = hoveredNodeId && (conn.id.includes(hoveredNodeId) || conn.id.startsWith(hoveredNodeId));
            return (
              <line
                key={conn.id}
                x1={conn.fromX}
                y1={conn.fromY}
                x2={conn.toX}
                y2={conn.toY}
                stroke={isHovered ? '#06b6d4' : '#1e293b'}
                strokeWidth={isHovered ? 2.5 : 1.5}
                strokeDasharray={isHovered ? '0' : '4,3'}
                className="transition-all duration-200"
              />
            );
          })}

          {/* Render Nodes */}
          {treeNodesList.map((n) => {
            const isHovered = hoveredNodeId === n.id;
            const isSelected = selectedNodeId === n.id;
            const colors = getNodeColor(n.type);
            
            // Get fill/stroke
            const strokeColor = isSelected ? '#06b6d4' : (isHovered ? '#06b6d4' : '#334155');
            const fillColor = isSelected ? '#0e313d' : '#0f172a';
            const textColor = colors.includes('cyan') ? '#06b6d4' : (colors.includes('emerald') ? '#10b981' : (colors.includes('amber') ? '#f59e0b' : '#f8fafc'));

            return (
              <g 
                key={n.id} 
                className="cursor-pointer transition-transform duration-200"
                onClick={() => handleNodeClick(n.node)}
                onMouseEnter={() => setHoveredNodeId(n.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
              >
                <rect
                  x={n.x - 55}
                  y={n.y - 18}
                  width={110}
                  height={36}
                  rx={6}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={isSelected ? 2 : (isHovered ? 1.5 : 1)}
                  className="transition-all duration-200 shadow-md"
                />
                <text
                  x={n.x}
                  y={n.y - 3}
                  textAnchor="middle"
                  fill={textColor}
                  fontSize={9}
                  fontWeight="bold"
                  fontFamily="monospace"
                  className="select-none tracking-wider"
                >
                  {n.type.replace('Declaration', '').replace('Statement', '').replace('Expression', '').toUpperCase()}
                </text>
                <text
                  x={n.x}
                  y={n.y + 10}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize={9}
                  fontFamily="sans-serif"
                  className="select-none font-medium truncate"
                >
                  {n.name.length > 14 ? n.name.slice(0, 12) + '..' : n.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-5 min-h-[calc(100vh-140px)]">
      
      {/* Upper Brand/Status Strip */}
      <div className="bg-white border border-brand-border rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-accent/10 border border-brand-accent/20 rounded-xl flex items-center justify-center text-brand-accent shadow-[0_0_15px_rgba(6,182,212,0.1)]">
            <Cpu size={20} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">AST Matrix Core Analyzer</h2>
              <span className="bg-emerald-50 text-emerald-700 text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-100 uppercase tracking-widest flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                Local Core Active
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Syntactic syntax tree extraction, complexity indices, and refactoring guidelines running 100% locally & offline.</p>
          </div>
        </div>

        {/* Preset Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono font-bold uppercase text-slate-400 mr-1.5 flex items-center gap-1">
            <BookOpen size={11} /> Load Template:
          </span>
          {Object.keys(CODE_PRESETS).map((preset) => (
            <button
              key={preset}
              onClick={() => selectPreset(preset as keyof typeof CODE_PRESETS)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all border ${
                selectedPreset === preset
                  ? 'bg-brand-accent text-white border-brand-accent shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {preset === 'reactComponent' ? 'React Component' :
               preset === 'basicVar' ? 'Declarations' :
               preset === 'complexLogic' ? 'Deep Nesting' : 'Async Class'}
            </button>
          ))}
        </div>
      </div>

      {/* Static Analysis Quick Sliders & Bento Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Maintainability Index Card */}
        <div className="bg-white border border-brand-border rounded-xl p-4 flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-accent/5 rounded-full blur-xl" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
              <Sparkles size={11} className="text-cyan-500" /> Maintainability Index
            </p>
            <h3 className="text-2xl font-bold text-slate-900 font-mono tracking-tight">
              {parseResult.metrics.maintainabilityIndex}%
            </h3>
            <p className="text-[10px] text-slate-500 font-medium mt-1">
              {parseResult.metrics.maintainabilityIndex > 75 ? 'Highly Maintainable' : 
               parseResult.metrics.maintainabilityIndex > 50 ? 'Moderate Complexity' : 'Difficult to Maintain'}
            </p>
          </div>
          <div className="w-14 h-14 relative flex items-center justify-center">
            {/* Simple circular gauge */}
            <svg className="w-14 h-14 transform -rotate-90">
              <circle cx="28" cy="28" r="24" stroke="#f1f5f9" strokeWidth="4.5" fill="transparent" />
              <circle cx="28" cy="28" r="24" stroke="#06b6d4" strokeWidth="4.5" fill="transparent"
                strokeDasharray={150.7}
                strokeDashoffset={150.7 - (150.7 * parseResult.metrics.maintainabilityIndex) / 100}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-[10px] font-bold text-slate-700 font-mono">
              {parseResult.metrics.maintainabilityIndex}
            </span>
          </div>
        </div>

        {/* Cognitive Complexity Card */}
        <div className="bg-white border border-brand-border rounded-xl p-4 flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
              <Sliders size={11} className="text-amber-500" /> Cognitive Complexity
            </p>
            <h3 className="text-2xl font-bold text-slate-900 font-mono tracking-tight">
              {parseResult.metrics.cognitiveComplexity}
            </h3>
            <p className="text-[10px] text-slate-500 font-medium mt-1">
              {parseResult.metrics.cognitiveComplexity > 15 ? 'Critical complexity limit' : 
               parseResult.metrics.cognitiveComplexity > 8 ? 'Refactoring advised' : 'Clean & highly readable'}
            </p>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            parseResult.metrics.cognitiveComplexity > 15 ? 'bg-rose-50 text-rose-500 border border-rose-100' :
            parseResult.metrics.cognitiveComplexity > 8 ? 'bg-amber-50 text-amber-500 border border-amber-100' :
            'bg-emerald-50 text-emerald-500 border border-emerald-100'
          }`}>
            <AlertTriangle size={18} className={parseResult.metrics.cognitiveComplexity > 8 ? 'animate-bounce' : ''} />
          </div>
        </div>

        {/* Declaration Breakdown Card */}
        <div className="bg-white border border-brand-border rounded-xl p-4 shadow-sm relative overflow-hidden">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
            <Brackets size={11} className="text-emerald-500" /> Declarations Count
          </p>
          <div className="grid grid-cols-4 gap-1 text-center font-mono">
            <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Func</div>
              <div className="text-xs font-bold text-slate-800">{parseResult.metrics.declarationsCount.functions}</div>
            </div>
            <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Class</div>
              <div className="text-xs font-bold text-slate-800">{parseResult.metrics.declarationsCount.classes}</div>
            </div>
            <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Var</div>
              <div className="text-xs font-bold text-slate-800">{parseResult.metrics.declarationsCount.variables}</div>
            </div>
            <div className="bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Imp</div>
              <div className="text-xs font-bold text-slate-800">{parseResult.metrics.declarationsCount.imports}</div>
            </div>
          </div>
        </div>

        {/* Lexer / Parser Token Card */}
        <div className="bg-white border border-brand-border rounded-xl p-4 flex items-center justify-between shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
              <Layers size={11} className="text-purple-500" /> Token Density
            </p>
            <h3 className="text-2xl font-bold text-slate-900 font-mono tracking-tight">
              {parseResult.metrics.totalTokens}
            </h3>
            <p className="text-[10px] text-slate-500 font-medium mt-1">
              Parsed from {parseResult.metrics.totalLines} lines of source code
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center">
            <Code size={18} />
          </div>
        </div>

      </div>

      {/* Main Parser Panel Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* LEFT COLUMN: Editor & Diagnostics (5/12 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          
          {/* Input Source Code Area */}
          <div className="bg-white border border-brand-border rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="bg-slate-50 border-b border-brand-border p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCode size={14} className="text-brand-accent" />
                <span className="text-xs font-bold text-slate-700 tracking-wider uppercase">Source Code Sandbox</span>
              </div>
              <span className="text-[9px] font-mono bg-slate-200/80 px-2 py-0.5 rounded text-slate-600">
                EDITABLE CANVAS
              </span>
            </div>
            
            <div className="relative">
              {/* Line numbers column simulated alongside text area */}
              <div className="flex font-mono text-xs leading-relaxed">
                <div className="bg-slate-50/50 text-slate-300 text-right pr-2 pl-3 py-3 select-none border-r border-slate-100 w-10 shrink-0">
                  {code.split('\n').map((_, i) => {
                    const lineNum = i + 1;
                    const isHighlighted = lineHighlightRange && lineNum >= lineHighlightRange.start && lineNum <= lineHighlightRange.end;
                    return (
                      <div 
                        key={i} 
                        className={`transition-colors duration-200 ${isHighlighted ? 'text-cyan-500 font-bold bg-cyan-50' : ''}`}
                      >
                        {lineNum}
                      </div>
                    );
                  })}
                </div>
                
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="// Paste your JavaScript/TypeScript code here to parse"
                  className="w-full h-[280px] p-3 focus:outline-none resize-none font-mono text-slate-800 bg-white placeholder-slate-400 select-text overflow-y-auto"
                  spellCheck={false}
                />
              </div>

              {/* Lexing Error Toast */}
              {parseResult.error && (
                <div className="absolute bottom-3 left-3 right-3 bg-red-50 border border-red-200 rounded-lg p-2.5 flex items-start gap-2 text-xs text-red-700 shadow-md">
                  <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Parsing Syntax Error:</span> {parseResult.error}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Offline Companion Refactor Diagnostics */}
          <div className="bg-white border border-brand-border rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="bg-slate-50 border-b border-brand-border p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle size={14} className="text-amber-500" />
                <span className="text-xs font-bold text-slate-700 tracking-wider uppercase">Local Refactor Guide</span>
              </div>
              <span className="text-[10px] font-mono text-brand-accent font-bold">
                {parseResult.issues.length} WARNING{parseResult.issues.length !== 1 ? 'S' : ''} DETECTED
              </span>
            </div>

            <div className="p-3 max-h-[350px] overflow-y-auto space-y-2.5 custom-scrollbar">
              {parseResult.issues.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
                  <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 border border-emerald-100">
                    <CheckCircle2 size={20} />
                  </div>
                  <h4 className="text-xs font-bold text-slate-700 mt-1">Excellent Structural Integrity</h4>
                  <p className="text-[10px] text-slate-400 max-w-[200px]">No design smells, high nesting branches, or legacy var keywords detected inside the parse sequence.</p>
                </div>
              ) : (
                parseResult.issues.map((issue) => (
                  <div 
                    key={issue.id}
                    className={`p-3 rounded-xl border text-xs leading-normal transition-all hover:shadow-xs flex flex-col gap-1.5 ${
                      issue.severity === 'high' 
                        ? 'bg-rose-50/50 border-rose-100 text-rose-950' 
                        : issue.severity === 'medium'
                        ? 'bg-amber-50/50 border-amber-100 text-amber-950'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
                        issue.severity === 'high'
                          ? 'bg-rose-100 text-rose-700 border-rose-200'
                          : issue.severity === 'medium'
                          ? 'bg-amber-100 text-amber-700 border-amber-200'
                          : 'bg-slate-200 text-slate-600 border-slate-300'
                      }`}>
                        {issue.severity} Priority
                      </span>
                      {issue.loc && (
                        <span className="font-mono text-[10px] text-slate-400">
                          Line {issue.loc.start.line}
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900">{issue.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{issue.description}</p>
                    </div>

                    <div className="bg-white/80 border border-slate-100 p-2 rounded-lg text-[10px] font-medium text-slate-600 mt-1 flex gap-1.5 items-start">
                      <Zap size={11} className="text-brand-accent shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-brand-accent">Suggestion:</span> {issue.suggestion}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Interactive AST visualizers (7/12 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          
          {/* Output Viewer Tabs */}
          <div className="bg-white border border-brand-border rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="bg-slate-50 border-b border-brand-border px-4 py-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              
              {/* Tab Toggles */}
              <div className="flex items-center gap-1.5 bg-slate-200/55 p-1 rounded-lg">
                <button
                  onClick={() => setActiveTab('tree')}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'tree'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Brackets size={12} />
                  AST Tree Hierarchy
                </button>
                <button
                  onClick={() => setActiveTab('graph')}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'graph'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Layers size={12} />
                  Tactical AST Blueprint
                </button>
              </div>

              {/* Search Bar (Only shown on AST Tree view) */}
              {activeTab === 'tree' && (
                <div className="relative w-full sm:w-44">
                  <Search size={12} className="absolute left-2.5 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search AST nodes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-slate-200 pl-7 pr-2.5 py-1.5 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:border-brand-accent font-sans"
                  />
                </div>
              )}

            </div>

            {/* Content Body */}
            <div className="p-4 bg-slate-50/30">
              {activeTab === 'tree' ? (
                <div className="bg-white border border-brand-border rounded-xl p-3 min-h-[360px] max-h-[450px] overflow-y-auto custom-scrollbar">
                  {parseResult.rootNode ? (
                    <div className="space-y-1">
                      <ASTTreeItem node={parseResult.rootNode} depth={0} />
                    </div>
                  ) : (
                    <div className="text-center py-20 text-slate-400 text-xs">
                      No code loaded inside analyzer sandbox
                    </div>
                  )}
                </div>
              ) : (
                renderSVGGraph()
              )}
            </div>

            {/* Trace Legend / Details strip */}
            <div className="bg-slate-50 border-t border-brand-border px-4 py-2.5 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5 font-medium">
                <Info size={11} className="text-brand-accent" />
                Clicking nodes highlights corresponding line scopes.
              </span>
              <span className="font-mono text-[10px]">
                Active Index: {selectedNodeId ? `[${selectedNodeId.toUpperCase()}]` : 'NONE'}
              </span>
            </div>

          </div>

          {/* Syntactic Analysis Details Guide */}
          <div className="bg-white border border-brand-border rounded-xl p-4 shadow-sm flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex gap-2.5 items-start">
              <div className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-100 flex items-center justify-center shrink-0 text-cyan-600 mt-0.5">
                <Info size={15} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">Why use an AST companion?</h4>
                <p className="text-[10px] text-slate-400 max-w-lg mt-0.5">
                  An Abstract Syntax Tree (AST) parses human source code into structural blocks that compilers read. By analyzing syntax trees locally in offline mode, you enjoy instant formatting diagnostics, cognitive complexity audits, and structure charts with zero lag, zero cloud connections, and complete confidentiality.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
