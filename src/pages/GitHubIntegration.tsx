import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, doc, setDoc, deleteDoc, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { 
  Github, Star, GitFork, ExternalLink, RefreshCw, Search, Plus, Trash2, 
  Check, AlertCircle, Link2, Smile 
} from 'lucide-react';
import { Repository } from '../types';
import { cn } from '../lib/utils';

const DEFAULT_REPOS: Repository[] = [
  { id: 1111111, name: "mgcinishaun/devflow-ai", stars: 120, forks: 45, language: "TypeScript", lastCommit: "2h ago: \"Feat: real-time updates completed\"" },
  { id: 2222222, name: "facebook/react", stars: 224109, forks: 45520, language: "JavaScript", lastCommit: "Yesterday: \"Fix concurrent render alerts\"" },
];

export default function GitHubIntegration() {
  const { user } = useAuth();
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Repo Add state
  const [showAddForm, setShowAddForm] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [syncing, setSyncing] = useState(false);

  // Fetch linked repositories
  const fetchRepos = async (silent = false) => {
    if (!silent) setLoading(true);
    let loadedRepos: Repository[] = [];
    
    try {
      if (user?.uid) {
        const colRef = collection(db, 'users', user.uid, 'repositories');
        const querySnapshot = await getDocs(colRef);
        querySnapshot.forEach((docSnap) => {
          loadedRepos.push(docSnap.data() as Repository);
        });
      }
    } catch (error) {
      console.warn('Firestore fallback required:', error);
    }

    if (loadedRepos.length === 0) {
      const stored = localStorage.getItem(`devflow_repos_${user?.uid || 'anonymous'}`);
      if (stored) {
        try {
          loadedRepos = JSON.parse(stored);
        } catch (e) {
          console.error('Error parsing stored repos:', e);
        }
      }
    }

    if (loadedRepos.length === 0) {
      loadedRepos = [...DEFAULT_REPOS];
      localStorage.setItem(`devflow_repos_${user?.uid || 'anonymous'}`, JSON.stringify(loadedRepos));
    }

    setRepos(loadedRepos);
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    fetchRepos();
  }, [user?.uid]);

  // Handle linking a new repository URL
  const handleLinkRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!repoUrl.trim()) {
      setFormError('Please enter a GitHub repository path (e.g. owner/repo).');
      return;
    }

    const cleanUrl = repoUrl.trim();
    const parts = cleanUrl.replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").split("/");
    if (parts.length < 2 || !parts[0] || !parts[1]) {
      setFormError('Format invalid. Specify either "owner/repo" or use the full URL.');
      return;
    }

    setAddLoading(true);

    try {
      const response = await fetch('/api/github/info', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ repoUrl: cleanUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Connection failed. Verify repo path accessibility.');
      }

      const isDuplicate = repos.some(r => r.id === data.id);
      if (isDuplicate) {
        throw new Error('This repository has already been linked to your project dashboard.');
      }

      const updatedRepos = [data, ...repos];
      setRepos(updatedRepos);

      localStorage.setItem(`devflow_repos_${user?.uid || 'anonymous'}`, JSON.stringify(updatedRepos));

      if (user?.uid) {
        try {
          const docRef = doc(db, 'users', user.uid, 'repositories', data.id.toString());
          await setDoc(docRef, data);
        } catch (fsError) {
          console.warn('Using local cache fallback:', fsError);
        }
      }

      setFormSuccess(`Connected! "${data.name}" linked successfully.`);
      setRepoUrl('');
      
      setTimeout(() => {
        setShowAddForm(false);
        setFormSuccess('');
      }, 2000);

    } catch (err: any) {
      console.error('Link process failed:', err);
      setFormError(err.message || 'Error occurred while validating repository details.');
    } finally {
      setAddLoading(false);
    }
  };

  const handleRemoveRepo = async (repoId: number) => {
    const updatedRepos = repos.filter(r => r.id !== repoId);
    setRepos(updatedRepos);

    localStorage.setItem(`devflow_repos_${user?.uid || 'anonymous'}`, JSON.stringify(updatedRepos));

    if (user?.uid) {
      try {
        const docRef = doc(db, 'users', user.uid, 'repositories', repoId.toString());
        await deleteDoc(docRef);
      } catch (fsError) {
        console.warn('Firestore deletion skip:', fsError);
      }
    }
  };

  const handleSyncAll = async () => {
    setSyncing(true);
    const updatedRepos: Repository[] = [];

    for (const repo of repos) {
      if (repo.id === 1111111 || repo.id === 2222222) {
        updatedRepos.push(repo);
        continue;
      }

      try {
        const response = await fetch('/api/github/info', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ repoUrl: repo.name }),
        });
        if (response.ok) {
          const freshData = await response.json();
          updatedRepos.push(freshData);

          if (user?.uid) {
            const docRef = doc(db, 'users', user.uid, 'repositories', freshData.id.toString());
            setDoc(docRef, freshData).catch(e => console.warn('Sync state write delay:', e));
          }
        } else {
          updatedRepos.push(repo);
        }
      } catch (e) {
        updatedRepos.push(repo);
      }
    }

    setRepos(updatedRepos);
    localStorage.setItem(`devflow_repos_${user?.uid || 'anonymous'}`, JSON.stringify(updatedRepos));
    setSyncing(false);
  };

  const filteredRepos = repos.filter(repo => 
    repo.name?.toLowerCase()?.includes(search.toLowerCase()) ?? false
  );

  return (
    <div className="h-full flex flex-col space-y-4 sm:space-y-6 p-3 sm:p-6 overflow-y-auto bg-slate-50/50 custom-scrollbar">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm">
        <div>
          <span className="p-1 px-3 rounded-full text-[10px] font-bold bg-indigo-50 text-brand-accent flex items-center gap-1.5 w-fit mb-2">
            <Github size={12} className="text-indigo-600 animate-pulse" />
            Connected Resource Library
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">External Repo Integrations</h2>
          <p className="text-xs text-slate-500 max-w-xl">
            Link your GitHub libraries, style sets, or template databases instantly. Stream stats, stars, languages, and commit milestones in one dashboard.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={handleSyncAll}
            disabled={syncing || loading}
            className="bg-indigo-50 border border-indigo-250 hover:bg-indigo-100 text-indigo-700 font-sans font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw size={13} className={cn(syncing ? 'animate-spin' : '')} />
            {syncing ? "Syncing..." : "Refresh Resource Metrics"}
          </button>

          <button 
            onClick={() => {
              setShowAddForm(!showAddForm);
              setFormError('');
              setFormSuccess('');
            }}
            className="bg-brand-accent hover:opacity-95 text-white font-sans font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-100 cursor-pointer flex items-center gap-1.5"
          >
            <Plus size={13} strokeWidth={2.5} />
            Connect Repository
          </button>
        </div>
      </div>

      {/* Expandable Link Form */}
      {showAddForm && (
        <div className="p-4 sm:p-5 bg-white border border-brand-border rounded-2xl shadow-sm space-y-4 animate-in slide-in-from-top-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Link2 size={13} className="text-indigo-600" />
              Link New External Resource
            </h4>
            <span className="text-[10px] text-slate-400 font-medium">Auto API connection</span>
          </div>

          <form onSubmit={handleLinkRepo} className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              placeholder="e.g. facebook/react or full GitHub link..."
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              disabled={addLoading}
              className="px-3 py-2 bg-slate-50 border border-brand-border rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand-accent focus:bg-white transition-all flex-1"
            />
            <button
              type="submit"
              disabled={addLoading}
              className="bg-brand-accent hover:opacity-95 text-white font-sans font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-100 cursor-pointer flex items-center justify-center gap-1.5"
            >
              {addLoading ? (
                <>
                  <RefreshCw size={12} className="animate-spin" />
                  Connecting...
                </>
              ) : (
                "Verify & Connect"
              )}
            </button>
          </form>

          {formError && (
            <div className="flex items-center gap-2 p-3 border border-red-250 bg-red-50 text-red-750 text-xs rounded-xl font-medium">
              <AlertCircle size={14} className="shrink-0" />
              {formError}
            </div>
          )}

          {formSuccess && (
            <div className="flex items-center gap-2 p-3 border border-green-250 bg-green-50 text-green-750 text-xs rounded-xl font-medium">
              <Check size={14} className="shrink-0 animate-bounce" />
              {formSuccess}
            </div>
          )}
        </div>
      )}

      {/* Main Grid View */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-brand-border shadow-sm flex-1 flex flex-col space-y-5 min-h-[400px]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          <input 
            type="text" 
            placeholder="Search through connected directories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-brand-border rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand-accent focus:bg-white transition-all"
          />
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pr-1">
          {loading ? (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-44 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 animate-pulse"></div>
            ))
          ) : filteredRepos.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center space-y-3">
              <Github size={36} className="text-slate-350 animate-pulse" />
              <p className="text-xs text-slate-400 font-semibold font-sans">No repositories matched your filter description</p>
              <button 
                onClick={() => setShowAddForm(true)} 
                className="bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 font-sans font-bold text-xs px-3 py-1.5 rounded-xl transition-all cursor-pointer"
              >
                Add Resource
              </button>
            </div>
          ) : filteredRepos.map((repo) => (
            <div key={repo.id} className="bg-slate-50/35 p-4 sm:p-5 border border-slate-200/60 rounded-2xl hover:border-indigo-350 hover:bg-white transition-all flex flex-col justify-between min-h-[175px]">
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100">
                    <Github size={16} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {repo.id !== 1111111 && repo.id !== 2222222 ? (
                      <span className="text-[9px] font-bold text-green-700 bg-green-50 border border-green-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-green-500 animate-ping"></span>
                        Linked Active
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                        Demo
                      </span>
                    )}

                    {repo.html_url && (
                      <a 
                        href={repo.html_url} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="p-1 px-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-white transition-all"
                        title="View online folder"
                      >
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
                
                <h3 className="text-xs font-bold text-slate-900 mb-1 leading-tight line-clamp-1">{repo.name}</h3>
                
                {repo.description ? (
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed mb-3 pr-2">
                    {repo.description}
                  </p>
                ) : (
                  <p className="text-[10px] text-slate-400 italic mb-3">
                    No description added.
                  </p>
                )}
              </div>

              <div className="space-y-3 pt-2.5 border-t border-slate-100">
                <p className="text-[10px] text-slate-500 font-medium tracking-tight truncate">
                  📌 {repo.lastCommit}
                </p>
                
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <Star size={11} className="text-amber-500" />
                    {repo.stars.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <GitFork size={11} className="text-slate-400" />
                    {repo.forks.toLocaleString()}
                  </div>
                  
                  <div className="flex items-center gap-1.5 ml-auto">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                    <span className="text-[10px] font-bold text-indigo-700">{repo.language || 'Text'}</span>
                  </div>

                  <button
                    onClick={() => handleRemoveRepo(repo.id)}
                    className="p-1.5 border border-red-150 hover:bg-red-50 text-red-600 rounded-lg transition-colors cursor-pointer"
                    title="Disconnect Resource"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
