import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Terminal, 
  ChevronRight, 
  Github, 
  PenTool, 
  Activity,
  ArrowRight,
  Code2,
  Heart,
  Shield,
  ShieldCheck,
  Key,
  Users,
  CheckCircle,
  HelpCircle,
  Unlock,
  Layers,
  Smile,
  BarChart3,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function LandingPage() {
  const { login, loginWithEmail, signUpWithEmail, loginSandbox } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [creatorCode, setCreatorCode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  // Email login states
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loadingEmail, setLoadingEmail] = useState(false);

  const isIframe = typeof window !== 'undefined' && window.self !== window.top;

  const handleGoogleLogin = async () => {
    setLoadingGoogle(true);
    setAuthError(null);
    try {
      await login();
      setShowAuthModal(false);
    } catch (err: any) {
      console.error("Google Auth process error:", err);
      setAuthError(err?.message || "Google Connection has encountered an error. Please verify authorization settings or use Email authentication.");
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setAuthError("Please provide both email and password credentials.");
      return;
    }
    if (isSignUp && !fullName) {
      setAuthError("Please provide your full name for registration.");
      return;
    }

    setLoadingEmail(true);
    setAuthError(null);
    try {
      if (isSignUp) {
        await signUpWithEmail(email, password, fullName);
      } else {
        await loginWithEmail(email, password);
      }
      setShowAuthModal(false);
    } catch (err: any) {
      console.error("Email authentication failure:", err);
      setAuthError(err?.message || "Authentication failed. Please verify your credentials.");
    } finally {
      setLoadingEmail(false);
    }
  };

  const handleSovereignBypass = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (creatorCode.trim() === '123456789') {
      await loginSandbox('Chief Architect Mgcini Shaun', 'mgcinishaun524@gmail.com', true);
      setShowAuthModal(false);
    } else {
      setAuthError("Bypass key rejected: The key provided does not match any register in the workspace credentials.");
    }
  };

  const handleLocalSandboxLogin = async () => {
    setAuthError(null);
    await loginSandbox('Operator Core Sandbox', 'operator@devflow.local', false);
    setShowAuthModal(false);
  };

  return (
    <div className="min-h-screen bg-[#FBF9F4] text-slate-800 selection:bg-brand-accent/20 selection:text-slate-900 custom-scrollbar overflow-x-hidden relative">
      
      {/* Decorative Warm Shapes */}
      <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-tr from-indigo-100/40 to-pink-100/40 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-gradient-to-tr from-amber-50/40 to-indigo-100/30 blur-3xl pointer-events-none"></div>

      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-brand-border px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-accent rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
            <Terminal size={16} className="text-white" />
          </div>
          <span className="font-sans font-bold text-base tracking-tight text-slate-900">DevFlow Workspace</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-[11px] font-sans font-semibold uppercase tracking-wider text-slate-500">
          <a href="#features" className="hover:text-brand-accent transition-colors">Core Features</a>
          <a href="#about" className="hover:text-brand-accent transition-colors">Collaborative Edge</a>
          <a href="#pricing" className="hover:text-brand-accent transition-colors">Workspace Tiers</a>
        </div>
        <button 
          onClick={() => setShowAuthModal(true)}
          className="bg-brand-accent hover:bg-opacity-95 text-white font-sans font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-100 cursor-pointer flex items-center gap-1.5 hover:scale-105 active:scale-95 duration-150"
          id="nav_init_uplink"
        >
          Activate Workspace
          <ChevronRight size={14} />
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-36 pb-20 px-6 max-w-7xl mx-auto overflow-hidden">
        
        <div className="text-center space-y-6 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center"
          >
            <span className="px-4 py-1.5 border border-indigo-100 bg-white shadow-sm rounded-full flex items-center gap-2 text-brand-accent text-xs font-semibold">
              <Smile size={13} className="text-pink-500" />
              Empowering Creative & Technical Teams Alike
            </span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-7xl font-sans font-extrabold tracking-tight text-slate-900 leading-[1.05]"
          >
            The Beautiful, Friendly <br />
            <span className="bg-gradient-to-r from-brand-accent via-purple-600 to-pink-500 bg-clip-text text-transparent">Collaborative Space</span><br />
            For Everyone
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto text-slate-500 font-sans text-base md:text-lg leading-relaxed font-medium"
          >
            Simplify your productivity cycle. An elegant, inclusive hub featuring a comprehensive task manager, smooth asset integrations, and an advanced writing companion. Beautifully designed for managers, creators, and engineers.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col md:flex-row items-center justify-center gap-4 pt-4"
          >
            <button 
              onClick={() => setShowAuthModal(true)}
              className="w-full md:w-auto px-8 py-3.5 bg-brand-accent hover:opacity-95 text-white font-sans font-bold text-sm tracking-tight rounded-xl shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 transition-all cursor-pointer hover:scale-105"
              id="hero_start_mission"
            >
              Get Started Instantly
              <ArrowRight size={16} />
            </button>
            <a 
              href="#features"
              className="w-full md:w-auto px-8 py-3.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-sans font-bold text-sm rounded-xl text-center transition-all cursor-pointer"
            >
              Learn More
            </a>
          </motion.div>
        </div>

        {/* Hero Illustration Device Frame */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-16 relative bg-white border border-slate-200/50 rounded-2xl p-3 shadow-xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#FBF9F4] via-transparent to-transparent z-10 pointer-events-none"></div>
          <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between mb-2">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
              <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
            </div>
            <span className="text-[11px] font-sans text-slate-400 font-bold uppercase tracking-wider">Flow_Workspace_Interface.png</span>
          </div>
          <img 
            src="https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=2000" 
            alt="Collaborative Space Preview" 
            className="w-full h-[500px] object-cover rounded-xl opacity-90"
          />
        </motion.div>
      </section>

      {/* Feature Grid Section */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto space-y-16 relative z-10">
        <div className="text-center space-y-3">
          <h2 className="text-2xl md:text-4xl font-sans font-bold tracking-tight text-slate-900">Your Simple Productivity Tools</h2>
          <p className="text-slate-500 font-medium text-xs md:text-sm max-w-xl mx-auto">We've designed a toolkit with clean interfaces so anyone can start coordinating immediately.</p>
          <div className="w-16 h-1 bg-gradient-to-r from-brand-accent to-pink-500 mx-auto rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: "AI Writing Partner",
              desc: "Get elegant summaries, brainstorm blog posts, and write clean notes instantly using Gemini's advanced contextual intelligence.",
              icon: PenTool,
              accent: "text-indigo-600",
              bg: "bg-indigo-50"
            },
            {
              title: "Shared Assets Hub",
              desc: "Seamless file linking and connected resources. Easily synchronize your assets with teammates, regardless of technical background.",
              icon: Github,
              accent: "text-blue-600",
              bg: "bg-blue-50"
            },
            {
              title: "Tasks & Projects",
              desc: "An intuitive drag-and-drop board for prioritizing milestones. Check off goals collaboratively in real-time.",
              icon: Activity,
              accent: "text-emerald-600",
              bg: "bg-emerald-50"
            },
            {
              title: "Documents & Pad",
              desc: "Draft copy, save outlines, and format rich documents in a fast, beautiful scratchpad sandbox interface.",
              icon: Code2,
              accent: "text-purple-600",
              bg: "bg-purple-50"
            },
            {
              title: "Growth Insights",
              desc: "Simple, easy-to-read charts that give summary parameters on team milestones without the statistical jargon.",
              icon: BarChart3,
              accent: "text-amber-600",
              bg: "bg-amber-50"
            },
            {
              title: "Unified Shield",
              desc: "Cozy security and encryption standards keeping your ideas, credentials, and data securely aligned.",
              icon: Shield,
              accent: "text-pink-600",
              bg: "bg-pink-50"
            }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -4 }}
              className="bg-white p-6 border border-brand-border rounded-2xl transition-all duration-300 relative group text-left shadow-sm hover:shadow-md"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className={`p-3 rounded-xl ${feature.bg} ${feature.accent}`}>
                  <feature.icon size={22} />
                </div>
                <h3 className="text-base font-bold text-slate-950">{feature.title}</h3>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed font-medium">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6 max-w-7xl mx-auto space-y-16 relative z-10">
        <div className="text-center space-y-3">
          <h2 className="text-2xl md:text-4xl font-sans font-bold tracking-tight text-slate-900">Simple, Transparent Options</h2>
          <p className="text-slate-500 font-medium text-xs md:text-sm">Find a comfortable space depending on your team's size.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              tier: "Starter Flow",
              price: "$0",
              desc: "Perfect for single creators & small sandboxes",
              features: ["3 Collaborative Projects", "Helper AI Partner", "Standard Assets View", "Beautiful Writing Pad"],
              cta: "Join as Guest",
              popular: false
            },
            {
              tier: "Professional Team",
              price: "$24",
              desc: "Constructed for active workspaces & managers",
              features: ["Unlimited Projects", "Premium Gemini Assistant", "Full Asset Integration", "Advanced Growth Insights", "Cozy Theme Controls"],
              cta: "Launch Pro Account",
              popular: true
            },
            {
              tier: "Global Enterprise",
              price: "$79",
              desc: "Tailored for organizations needing steady scale",
              features: ["Enterprise Grade Shields", "Dedicated Priority Support", "Full Analytics Portal", "Pre-Built Connectors", "Custom Assistance Guidelines"],
              cta: "Contact Workspace",
              popular: false
            }
          ].map((plan, i) => (
            <div 
              key={i}
              className={`bg-white p-8 rounded-2xl flex flex-col border transition-all text-left relative ${
                plan.popular ? 'border-indigo-400 shadow-md ring-1 ring-indigo-400/20' : 'border-slate-200 shadow-sm'
              }`}
            >
              {plan.popular && (
                <div className="absolute top-0 right-6 -translate-y-1/2 bg-indigo-500 text-white font-sans font-bold text-[9px] px-3.5 py-1 rounded-full uppercase tracking-widest shadow-sm">
                  MOST POPULAR
                </div>
              )}
              <h3 className="text-base font-bold text-slate-950 mb-1">{plan.tier}</h3>
              <p className="text-slate-400 text-xs font-semibold mb-4">{plan.desc}</p>
              
              <div className="flex items-baseline gap-1 mb-6 border-b border-slate-100 pb-5">
                <span className="text-3xl font-extrabold text-slate-900">{plan.price}</span>
                <span className="text-slate-500 font-medium text-xs">/month</span>
              </div>
              
              <ul className="flex-1 space-y-3 mb-8">
                {plan.features.map((feat, j) => (
                  <li key={j} className="flex items-center gap-2.5 text-xs text-slate-500 font-medium">
                    <CheckCircle size={14} className="text-indigo-500 shrink-0" />
                    {feat}
                  </li>
                ))}
              </ul>
              
              <button 
                onClick={() => setShowAuthModal(true)}
                className={`w-full py-3 rounded-xl font-sans font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                  plan.popular ? 'bg-brand-accent text-white hover:bg-opacity-95 hover:scale-[1.02]' : 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 px-6 border-t border-brand-border bg-white relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="space-y-3 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <Terminal size={20} className="text-brand-accent" />
              <span className="font-sans font-bold text-base tracking-tight text-slate-900">DevFlow Workspace</span>
            </div>
            <p className="text-slate-400 text-xs max-w-sm font-medium leading-relaxed">
              An elegant space simplifying productivity. Welcome to an exceptional collaborative hub built for everyone.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-12 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            <div className="space-y-3">
              <p className="text-slate-800 font-bold">Solutions</p>
              <ul className="space-y-2 normal-case font-medium">
                <li><a href="#" className="hover:text-brand-accent">Milestone Board</a></li>
                <li><a href="#" className="hover:text-brand-accent">Smart Editor</a></li>
                <li><a href="#" className="hover:text-brand-accent">Team Growth</a></li>
              </ul>
            </div>
            <div className="space-y-3">
              <p className="text-slate-800 font-bold">Workspace</p>
              <ul className="space-y-2 normal-case font-medium">
                <li><a href="#" className="hover:text-brand-accent">Integrations</a></li>
                <li><a href="#" className="hover:text-brand-accent">Privacy Center</a></li>
                <li><a href="#" className="hover:text-brand-accent">Guide Tutorials</a></li>
              </ul>
            </div>
            <div className="space-y-3">
              <p className="text-slate-800 font-bold">Company</p>
              <ul className="space-y-2 normal-case font-medium">
                <li><a href="#" className="hover:text-brand-accent">Brand Vision</a></li>
                <li><a href="#" className="hover:text-brand-accent">Security Trust</a></li>
                <li><a href="#" className="hover:text-brand-accent">Status Update</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400 font-medium">
          <p>© 2026 DevFlow Workspace. Beautifully configured.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-brand-accent">Privacy Policy</a>
            <a href="#" className="hover:text-brand-accent">Terms of Action</a>
          </div>
        </div>
      </footer>

      {/* Cozy Authorization Bridge Modal Overlay */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl relative"
          >
            {/* Header decor line */}
            <div className="h-1 bg-gradient-to-r from-brand-accent via-indigo-500 to-purple-600 w-full"></div>

            {/* Header of Modal */}
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-brand-accent" />
                <span className="font-sans font-bold text-xs uppercase tracking-wider text-slate-700">
                  {isSignUp ? "Create Workspace Account" : "Workspace Authentication"}
                </span>
              </div>
              <button 
                onClick={() => {
                  setShowAuthModal(false);
                  setAuthError(null);
                }}
                className="text-[11px] font-sans font-semibold text-slate-400 hover:text-slate-600 transition-colors px-2.5 py-1 border border-slate-200 bg-white rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="p-6 space-y-5 text-left">
              {authError && (
                <div className="p-3.5 border border-red-200 bg-red-50 rounded-xl flex items-start gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0"></div>
                  <p className="font-sans text-xs text-red-600 leading-normal font-medium flex-1">
                    {authError}
                  </p>
                </div>
              )}

              {/* Google login Button */}
              <button 
                onClick={handleGoogleLogin}
                disabled={loadingGoogle}
                className="w-full py-3 px-4 font-sans text-xs font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-sm active:scale-[0.99]"
              >
                {loadingGoogle ? (
                  <div className="w-3.5 h-3.5 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" width="16" height="16">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                )}
                <span>Continue with Google</span>
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-100"></div>
                <span className="flex-shrink mx-4 text-[9px] font-bold text-slate-400 uppercase tracking-widest">or continue with email</span>
                <div className="flex-grow border-t border-slate-100"></div>
              </div>

              {/* Email Login/Signup Form */}
              <form onSubmit={handleEmailAuth} className="space-y-3">
                {isSignUp && (
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 font-sans">Full Name</label>
                    <input 
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-brand-accent focus:bg-white px-3.5 py-2.5 text-xs font-sans text-slate-800 placeholder-slate-400 rounded-xl focus:outline-none transition-all"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 font-sans">Email Address</label>
                  <input 
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-brand-accent focus:bg-white px-3.5 py-2.5 text-xs font-sans text-slate-800 placeholder-slate-400 rounded-xl focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 font-sans">Password</label>
                  <input 
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-brand-accent focus:bg-white px-3.5 py-2.5 text-xs font-sans text-slate-800 placeholder-slate-400 rounded-xl focus:outline-none transition-all"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={loadingEmail}
                  className="w-full py-3 mt-2 font-sans text-xs font-bold tracking-wide bg-brand-accent hover:bg-opacity-95 text-white rounded-xl disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-100"
                >
                  {loadingEmail ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : isSignUp ? (
                    "Create Workspace Account"
                  ) : (
                    "Access Workspace"
                  )}
                </button>
              </form>

              {/* Toggle Signin/Signup */}
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setAuthError(null);
                  }}
                  className="font-sans text-xs text-slate-500 hover:text-brand-accent font-semibold transition-colors cursor-pointer"
                >
                  {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
                </button>
              </div>

              {/* Quiet Offline Bypass Link */}
              <div className="pt-4 border-t border-slate-100 text-center flex justify-center gap-4 text-[10px] font-sans text-slate-400 font-semibold">
                <button 
                  type="button"
                  onClick={handleLocalSandboxLogin}
                  className="hover:text-slate-600 underline transition-all cursor-pointer"
                >
                  Enter via Offline Sandbox
                </button>
                <span>•</span>
                <button 
                  type="button"
                  onClick={() => {
                    const code = prompt("Enter Chief Architect Bypass Passcode:");
                    if (code === '123456789') {
                      loginSandbox('Chief Architect Mgcini Shaun', 'mgcinishaun524@gmail.com', true);
                      setShowAuthModal(false);
                    } else if (code !== null) {
                      alert("Invalid sovereign key.");
                    }
                  }}
                  className="hover:text-slate-600 underline transition-all cursor-pointer"
                >
                  Sovereign Bypass
                </button>
              </div>
            </div>

            {/* Modal status footer */}
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-[9px] font-sans text-slate-400 font-bold uppercase tracking-wider">
              <span>Security Status: Secure SSL</span>
              <span className="text-emerald-600">● Live Connection</span>
            </div>

          </motion.div>
        </div>
      )}

    </div>
  );
}
