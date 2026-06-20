'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  BarChart3, Search, Terminal, Database, Users, Cpu, Download, 
  Share2, Settings, AlertCircle, Play, CheckCircle2, Loader2,
  RefreshCw, Plus, Filter, ArrowUpRight, Check, ShieldAlert,
  ArrowRight, Landmark, ExternalLink
} from 'lucide-react';

// Interfaces mapping database schema
interface ResearchJob {
  id: string;
  project_id: string;
  prompt: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  total_companies_found: number;
  total_contacts_found: number;
  created_at: string;
  updated_at: string;
}

interface Company {
  id: string;
  job_id: string;
  company_name: string;
  website: string;
  industry: string;
  employee_count: number;
  revenue: string;
  headquarters: string;
  funding: string;
  technologies: string[];
  growth_signals: string[];
  hiring_signals: string[];
  lead_score: number;
  created_at: string;
}

interface Contact {
  id: string;
  company_id: string;
  first_name: string;
  last_name: string;
  job_title: string;
  department: string;
  linkedin: string;
  email: string;
  phone: string;
  seniority: string;
  decision_maker_score: number;
  created_at: string;
}

interface AgentRun {
  id: string;
  job_id: string;
  agent_name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  logs: string;
  started_at: string;
  completed_at?: string;
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Auth State
  const [user, setUser] = useState<{ name: string; email: string; avatar: string } | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [showGoogleModal, setShowGoogleModal] = useState<boolean>(false);
  const [showProfileMenu, setShowProfileMenu] = useState<boolean>(false);

  // Tabs State
  const [activeTab, setActiveTab] = useState<string>('overview');
  
  // Data States
  const [jobs, setJobs] = useState<ResearchJob[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [agentRuns, setAgentRuns] = useState<AgentRun[]>([]);
  
  // UI Selection States
  const [selectedJobId, setSelectedJobId] = useState<string>('job-1');
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [promptInput, setPromptInput] = useState<string>('');
  
  // Actions Loading States
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [syncingJobId, setSyncingJobId] = useState<string | null>(null);
  const [enrichingRecordId, setEnrichingRecordId] = useState<string | null>(null);
  const [exportingJobId, setExportingJobId] = useState<string | null>(null);
  const [salesforceLog, setSalesforceLog] = useState<any[]>([]);

  // Salesforce Connection Setup Mock
  const [sfConnected, setSfConnected] = useState<boolean>(true);
  const [sfAuthLoading, setSfAuthLoading] = useState<boolean>(false);

  // Ref for auto-scrolling terminal logs
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auth lifecycle hooks
  useEffect(() => {
    const savedUser = localStorage.getItem('cority_auth_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setAuthLoading(false);
  }, []);

  const handleGoogleSignIn = (selectedUser: { name: string; email: string; avatar: string }) => {
    localStorage.setItem('cority_auth_user', JSON.stringify(selectedUser));
    setUser(selectedUser);
    setShowGoogleModal(false);
  };

  const handleSignOut = () => {
    localStorage.removeItem('cority_auth_user');
    setUser(null);
    setShowProfileMenu(false);
    router.push('/');
  };

  // Fetch initial data
  const fetchData = async () => {
    try {
      const jobsRes = await fetch('/api/jobs');
      const jobsData = await jobsRes.json();
      setJobs(Array.isArray(jobsData) ? jobsData : []);

      const compsRes = await fetch('/api/companies');
      const compsData = await compsRes.json();
      setCompanies(Array.isArray(compsData) ? compsData : []);

      const contsRes = await fetch('/api/contacts');
      const contsData = await contsRes.json();
      setContacts(Array.isArray(contsData) ? contsData : []);
    } catch (e) {
      console.error('Failed to load dashboard data:', e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sync state if prompt passed in url query params
  useEffect(() => {
    const urlPrompt = searchParams.get('prompt');
    if (urlPrompt) {
      setPromptInput(urlPrompt);
      setActiveTab('workspace');
      // Trigger submission
      handleRunPrompt(urlPrompt);
      // Remove query param to prevent loops
      router.replace('/dashboard');
    }
  }, [searchParams]);

  // Polling for active jobs
  useEffect(() => {
    const activeJob = Array.isArray(jobs) ? jobs.find(j => j.status === 'running' || j.status === 'pending') : undefined;
    if (!activeJob) return;

    const interval = setInterval(async () => {
      try {
        const jobsRes = await fetch('/api/jobs');
        const jobsData = await jobsRes.json();
        setJobs(Array.isArray(jobsData) ? jobsData : []);

        // Fetch updated companies & contacts
        const compsRes = await fetch('/api/companies');
        const compsData = await compsRes.json();
        setCompanies(Array.isArray(compsData) ? compsData : []);

        const contsRes = await fetch('/api/contacts');
        const contsData = await contsRes.json();
        setContacts(Array.isArray(contsData) ? contsData : []);

        // Fetch logs for current selected running job
        if (selectedJobId === activeJob.id) {
          // In real Supabase setup, you'd fetch specific runs for selected job
          // For prototype, we'll simulate fetching logs by updating db store runs in-memory
          // which is done automatically on backend.
          // Let's call /api/jobs to get logs or simulate.
        }
      } catch (e) {
        console.error('Error polling job state:', e);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [jobs, selectedJobId]);

  // Scroll terminal to bottom
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedJobId, jobs]);

  // Handlers
  const handleRunPrompt = async (promptText: string) => {
    if (!promptText.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText })
      });
      const data = await res.json();
      if (data.success) {
        setSelectedJobId(data.job_id);
        setPromptInput('');
        fetchData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEnrichRecord = async (id: string, type: 'company' | 'contact') => {
    setEnrichingRecordId(id);
    try {
      const res = await fetch('/api/enrich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_id: type === 'company' ? id : undefined,
          contact_id: type === 'contact' ? id : undefined
        })
      });
      const data = await res.json();
      if (data.success) {
        // Refresh local data
        await fetchData();
        if (type === 'company' && selectedCompany?.id === id) {
          setSelectedCompany(data.company);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setEnrichingRecordId(null);
    }
  };

  const handleSalesforceSync = async (jobId: string) => {
    setSyncingJobId(jobId);
    try {
      const res = await fetch('/api/salesforce-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: jobId })
      });
      const data = await res.json();
      if (data.success) {
        alert(`Successfully synchronized ${data.synced_records} leads to Salesforce!`);
        fetchData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSyncingJobId(null);
    }
  };

  const handleExportData = async (jobId: string, format: 'csv' | 'excel' | 'salesforce' | 'hubspot') => {
    setExportingJobId(jobId);
    try {
      const res = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_id: jobId, format })
      });
      const data = await res.json();
      
      // Trigger a browser file download of CSV content
      const blob = new Blob([data.data], { type: data.contentType });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = data.filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (e) {
      console.error(e);
    } finally {
      setExportingJobId(null);
    }
  };

  const handleConnectSalesforce = () => {
    setSfAuthLoading(true);
    setTimeout(() => {
      setSfConnected(prev => !prev);
      setSfAuthLoading(false);
    }, 1200);
  };

  // Helper selectors
  const activeJob = Array.isArray(jobs) ? (jobs.find(j => j.id === selectedJobId) || jobs[0]) : undefined;
  const activeJobCompanies = Array.isArray(companies) ? companies.filter(c => c.job_id === selectedJobId) : [];
  const activeJobContacts = Array.isArray(contacts) && Array.isArray(activeJobCompanies) ? contacts.filter(c => {
    const compIds = activeJobCompanies.map(co => co.id);
    return compIds.includes(c.company_id);
  }) : [];

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa] text-xs font-bold uppercase p-12 text-[#111111] font-sans">
        <Loader2 size={16} className="animate-spin text-[#FF6B00] mr-2" /> Loading Session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50/50 p-6 selection:bg-[#FF6B00] selection:text-white font-sans">
        <div className="max-w-md w-full bg-white border border-gray-200 p-8 rounded-[4px] shadow-lg flex flex-col items-center">
          {/* Logo */}
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-[#FF6B00] flex items-center justify-center rounded-[2px] font-bold text-white text-lg">
              C
            </div>
            <span className="font-extrabold text-xl tracking-tight text-[#111111] uppercase">
              CORITY<span className="text-[#FF6B00]">.AI</span>
            </span>
          </div>

          <h2 className="text-xl font-bold tracking-tight text-gray-900 text-center mb-2 uppercase">
            Sign in to Console
          </h2>
          <p className="text-xs text-gray-500 text-center mb-8 uppercase tracking-wider font-semibold">
            Access EHSQ B2B lead discovery & CRM sync tools
          </p>

          <button
            onClick={() => setShowGoogleModal(true)}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-700 font-bold text-xs tracking-wider border border-gray-300 py-3.5 px-4 rounded-[2px] transition-colors shadow-sm uppercase"
            suppressHydrationWarning={true}
          >
            {/* Google Icon SVG */}
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69c-.29 1.5-.1.13-1.15 3.86l.09.07 3.12 2.42c1.83-1.69 2.89-4.17 2.89-7.2z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.97-1.08 7.96-2.91l-3.86-3c-1.08.72-2.45 1.16-4.1 1.16-3.15 0-5.81-2.13-6.76-5.01l-3.66 2.83C3.54 21.05 7.42 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.24 14.24A7.16 7.16 0 0 1 4.8 12c0-.79.13-1.57.38-2.31L1.52 6.86C.54 8.81 0 10.97 0 13s.54 4.19 1.52 6.14l3.72-2.9z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.42 0 3.54 2.95 1.52 7.86l3.72 2.9c.95-2.88 3.61-5.01 6.76-5.01z"
              />
            </svg>
            Sign In with Google
          </button>

          <Link href="/" className="text-[10px] font-bold text-gray-500 hover:text-gray-900 transition-colors tracking-widest uppercase mt-6">
            ← BACK TO HOME
          </Link>
        </div>

        {/* Simulated Google Popup Modal */}
        {showGoogleModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white max-w-sm w-full border border-gray-200 rounded-[8px] shadow-2xl p-6 relative">
              <button 
                onClick={() => setShowGoogleModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 text-lg"
              >
                &times;
              </button>

              <div className="flex flex-col items-center mb-6">
                {/* Google Logo */}
                <svg className="w-8 h-8 mb-3" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <h3 className="text-sm font-semibold text-gray-900">Sign in with Google</h3>
                <p className="text-[10px] text-gray-500 mt-1">to continue to Cority.AI</p>
              </div>

              <div className="space-y-3.5">
                {/* Account Button 1 */}
                <button
                  onClick={() => handleGoogleSignIn({ name: 'Vijay Sirigiri', email: 'v.sirigiri@gmail.com', avatar: 'VS' })}
                  className="w-full flex items-center justify-between p-3 border border-gray-200 hover:bg-gray-50 rounded-[4px] text-left transition-colors"
                  suppressHydrationWarning={true}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/20 flex items-center justify-center text-xs font-bold">
                      VS
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-gray-900">Vijay Sirigiri</span>
                      <span className="block text-[9px] text-gray-400 font-semibold">v.sirigiri@gmail.com</span>
                    </div>
                  </div>
                  <span className="text-[9px] bg-blue-50 text-blue-600 font-bold px-1.5 py-0.5 rounded-[1px] uppercase">
                    Admin
                  </span>
                </button>

                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-gray-100"></div>
                  <span className="flex-shrink mx-3 text-[9px] text-gray-400 font-bold uppercase tracking-wider">OR SIGN IN AS NEW</span>
                  <div className="flex-grow border-t border-gray-100"></div>
                </div>

                {/* Form to login custom user */}
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const email = formData.get('email') as string;
                    const name = email.split('@')[0];
                    const avatar = name.substring(0, 2).toUpperCase();
                    if (email) {
                      handleGoogleSignIn({ name, email, avatar });
                    }
                  }}
                  className="space-y-3"
                >
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="Enter other email (e.g., guest@company.com)"
                    className="w-full p-2.5 border border-gray-200 text-xs rounded-[2px] outline-none focus:border-[#FF6B00]"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#FF6B00] hover:bg-[#E65100] text-white py-2 text-[10px] font-bold tracking-widest rounded-[2px] transition-colors uppercase"
                    suppressHydrationWarning={true}
                  >
                    CONTINUE TO CONSOLE
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white text-[#111111] antialiased">
      {/* Dashboard Top bar */}
      <header className="h-14 border-b border-gray-200 flex items-center justify-between px-6 bg-white shrink-0">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <div className="w-6 h-6 bg-[#FF6B00] flex items-center justify-center rounded-[2px] font-bold text-white text-xs">
              C
            </div>
            <span className="font-extrabold text-sm tracking-tight text-[#111111] uppercase">
              CORITY<span className="text-[#FF6B00]">.AI</span>
            </span>
          </Link>
          <span className="text-[10px] font-bold bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/20 px-2 py-0.5 rounded-[2px] uppercase">
            SaaS CONSOLE
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Credit Tracker */}
          <div className="hidden sm:flex items-center gap-3 bg-[#f8f9fa] border border-gray-200 px-3 py-1.5 rounded-[2px]">
            <span className="text-[10px] font-bold text-gray-500 uppercase">CREDIT USAGE:</span>
            <div className="w-24 bg-gray-200 h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#FF6B00] h-full" style={{ width: '42%' }}></div>
            </div>
            <span className="text-[10px] font-bold text-[#111111]">420 / 1000</span>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(prev => !prev)}
              className="flex items-center gap-2 hover:bg-gray-50 p-1.5 rounded-[2px] transition-colors text-left"
              suppressHydrationWarning={true}
            >
              <div className="w-8 h-8 rounded-full border border-[#0084FF] p-0.5 flex items-center justify-center bg-gray-50">
                <div className="w-full h-full rounded-full bg-[#0084FF]/10 text-[#0084FF] flex items-center justify-center text-xs font-bold uppercase">
                  {user.avatar}
                </div>
              </div>
              <div className="hidden md:block">
                <div className="text-xs font-bold text-[#111111]">{user.name}</div>
                <div className="text-[9px] font-bold text-gray-400 uppercase tracking-wide">
                  {user.email === 'v.sirigiri@gmail.com' ? 'Cority Admin' : 'Console User'}
                </div>
              </div>
            </button>

            {/* Profile Dropdown Menu */}
            {showProfileMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-[2px] shadow-lg py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <span className="block text-xs font-bold text-gray-900 truncate">{user.name}</span>
                    <span className="block text-[10px] text-gray-500 truncate font-semibold mt-0.5">{user.email}</span>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="w-full text-left px-4 py-2 text-xs font-bold tracking-wider text-red-600 hover:bg-red-50 transition-colors uppercase block"
                    suppressHydrationWarning={true}
                  >
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar Menu */}
        <aside className="w-60 border-r border-gray-200 bg-white flex flex-col justify-between shrink-0 hidden md:flex">
          <div className="p-4 space-y-6">
            <div>
              <span className="text-[9px] font-black tracking-widest text-gray-400 uppercase block mb-3 px-3">
                CORE WORKSPACE
              </span>
              <nav className="space-y-1">
                <button
                  onClick={() => { setActiveTab('overview'); fetchData(); }}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold tracking-wider rounded-[2px] transition-colors uppercase ${
                    activeTab === 'overview' 
                      ? 'bg-[#FF6B00] text-white' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <BarChart3 size={16} />
                  <span>Dashboard Overview</span>
                </button>
                <button
                  onClick={() => setActiveTab('workspace')}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold tracking-wider rounded-[2px] transition-colors uppercase ${
                    activeTab === 'workspace' 
                      ? 'bg-[#FF6B00] text-white' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Terminal size={16} />
                  <span>Research Workspace</span>
                </button>
              </nav>
            </div>

            <div>
              <span className="text-[9px] font-black tracking-widest text-gray-400 uppercase block mb-3 px-3">
                LEAD EXPLORERS
              </span>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('leads')}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold tracking-wider rounded-[2px] transition-colors uppercase ${
                    activeTab === 'leads' 
                      ? 'bg-[#FF6B00] text-white' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <ArrowRight size={16} />
                  <span>Lead Explorer</span>
                </button>
                <button
                  onClick={() => setActiveTab('companies')}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold tracking-wider rounded-[2px] transition-colors uppercase ${
                    activeTab === 'companies' 
                      ? 'bg-[#FF6B00] text-white' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Database size={16} />
                  <span>Company Explorer</span>
                </button>
                <button
                  onClick={() => setActiveTab('contacts')}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold tracking-wider rounded-[2px] transition-colors uppercase ${
                    activeTab === 'contacts' 
                      ? 'bg-[#FF6B00] text-white' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Users size={16} />
                  <span>Contact Explorer</span>
                </button>
              </nav>
            </div>

            <div>
              <span className="text-[9px] font-black tracking-widest text-gray-400 uppercase block mb-3 px-3">
                MONITOR & INTEGRATE
              </span>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('monitor')}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold tracking-wider rounded-[2px] transition-colors uppercase ${
                    activeTab === 'monitor' 
                      ? 'bg-[#FF6B00] text-white' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Cpu size={16} />
                  <span>Agent Monitor</span>
                </button>
                <button
                  onClick={() => setActiveTab('exports')}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold tracking-wider rounded-[2px] transition-colors uppercase ${
                    activeTab === 'exports' 
                      ? 'bg-[#FF6B00] text-white' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Download size={16} />
                  <span>Export Center</span>
                </button>
                <button
                  onClick={() => setActiveTab('salesforce')}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold tracking-wider rounded-[2px] transition-colors uppercase ${
                    activeTab === 'salesforce' 
                      ? 'bg-[#FF6B00] text-white' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Share2 size={16} />
                  <span>Salesforce Sync</span>
                </button>
              </nav>
            </div>

            <div>
              <span className="text-[9px] font-black tracking-widest text-gray-400 uppercase block mb-3 px-3">
                SYSTEM SETTINGS
              </span>
              <nav className="space-y-1">
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold tracking-wider rounded-[2px] transition-colors uppercase ${
                    activeTab === 'settings' 
                      ? 'bg-[#FF6B00] text-white' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Settings size={16} />
                  <span>Settings & Billing</span>
                </button>
              </nav>
            </div>
          </div>

          <div className="p-4 border-t border-gray-200">
            <span className="text-[9px] font-bold text-gray-400 uppercase block mb-1">Context.dev Connection</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-[10px] text-gray-700 font-semibold uppercase">API KEY ENGAGED</span>
            </div>
          </div>
        </aside>

        {/* Content Pane */}
        <main className="flex-1 bg-[#f8f9fa] overflow-y-auto flex flex-col">
          {/* TAB CONTENT: 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="p-6 space-y-6">
              {/* Headings */}
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                  DASHBOARD OVERVIEW
                </h2>
                <p className="text-xs text-gray-600 mt-1 uppercase font-semibold">
                  Cognitive lead generation and pipeline sync metrics.
                </p>
              </div>

              {/* Widgets Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-gray-200 p-5 rounded-[2px]">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">TOTAL COMPANIES FOUND</span>
                  <span className="block text-3xl font-black text-[#111111] mt-1">{companies.length}</span>
                </div>
                <div className="bg-white border border-gray-200 p-5 rounded-[2px]">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">TOTAL EXECUTIVE CONTACTS</span>
                  <span className="block text-3xl font-black text-[#111111] mt-1">{contacts.length}</span>
                </div>
                <div className="bg-white border border-gray-200 p-5 rounded-[2px]">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">ACTIVE RESEARCH JOBS</span>
                  <span className="block text-3xl font-black text-[#FF6B00] mt-1">
                    {jobs.filter(j => j.status === 'running' || j.status === 'pending').length}
                  </span>
                </div>
                <div className="bg-white border border-gray-200 p-5 rounded-[2px]">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">AGENT FLOW HEALTH</span>
                  <span className="block text-3xl font-black text-green-600 mt-1">100%</span>
                </div>
              </div>

              {/* Central overview display */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Active and Recent Jobs list */}
                <div className="bg-white border border-gray-200 rounded-[2px] lg:col-span-2 flex flex-col justify-between">
                  <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                    <span className="text-xs font-black tracking-wider text-gray-700 uppercase">RECENT RESEARCH JOBS</span>
                    <button 
                      onClick={() => setActiveTab('workspace')}
                      className="text-[10px] font-black tracking-widest text-[#FF6B00] uppercase hover:underline flex items-center gap-0.5"
                    >
                      NEW JOB <Plus size={12} />
                    </button>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {jobs.map((job) => (
                      <div key={job.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                        <div className="space-y-1 pr-4">
                          <span className="text-[9px] bg-gray-100 text-gray-600 px-1.5 py-0.5 font-bold uppercase rounded-[2px]">
                            {job.id}
                          </span>
                          <p className="text-xs font-semibold text-[#111111] line-clamp-1">
                            {job.prompt}
                          </p>
                          <span className="text-[10px] text-gray-400 block">
                            Triggered: {new Date(job.created_at).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {job.status === 'running' && (
                            <span className="text-[9px] bg-[#0084FF]/10 text-[#0084FF] border border-[#0084FF]/20 px-2 py-0.5 rounded-[2px] uppercase font-bold flex items-center gap-1">
                              <Loader2 size={10} className="animate-spin" /> {job.progress}%
                            </span>
                          )}
                          {job.status === 'completed' && (
                            <span className="text-[9px] bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-[2px] uppercase font-bold">
                              COMPLETED
                            </span>
                          )}
                          {job.status === 'pending' && (
                            <span className="text-[9px] bg-yellow-50 text-yellow-700 border border-yellow-200 px-2 py-0.5 rounded-[2px] uppercase font-bold">
                              PENDING
                            </span>
                          )}
                          
                          <button
                            onClick={() => { setSelectedJobId(job.id); setActiveTab('workspace'); }}
                            className="bg-gray-100 hover:bg-[#FF6B00] hover:text-white text-gray-600 border border-gray-200 p-1.5 rounded-[2px] transition-colors"
                            title="Open in Workspace"
                          >
                            <ArrowRight size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Agent Monitor mini panel */}
                <div className="bg-white border border-gray-200 rounded-[2px] p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-black tracking-wider text-gray-700 uppercase block mb-4 border-b border-gray-200 pb-2">
                      AGENT STACKS
                    </span>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-700">1. Research Agent (Context.dev)</span>
                        <span className="text-[9px] bg-green-50 text-green-700 px-1.5 font-bold uppercase rounded-[1px]">ONLINE</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-700">2. Company Discovery Agent</span>
                        <span className="text-[9px] bg-green-50 text-green-700 px-1.5 font-bold uppercase rounded-[1px]">ONLINE</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-700">3. Contact Discovery Agent</span>
                        <span className="text-[9px] bg-green-50 text-green-700 px-1.5 font-bold uppercase rounded-[1px]">ONLINE</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-700">4. Data Enrichment Agent</span>
                        <span className="text-[9px] bg-green-50 text-green-700 px-1.5 font-bold uppercase rounded-[1px]">ONLINE</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-700">5. Lead Scoring Agent</span>
                        <span className="text-[9px] bg-green-50 text-green-700 px-1.5 font-bold uppercase rounded-[1px]">ONLINE</span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setActiveTab('monitor')}
                    className="w-full text-center bg-gray-100 hover:bg-gray-200 py-2.5 text-[10px] font-bold tracking-widest text-[#111111] uppercase rounded-[2px] transition-colors mt-6"
                  >
                    MONITOR ACTIVE RUNS →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 2. RESEARCH WORKSPACE */}
          {activeTab === 'workspace' && (
            <div className="p-6 space-y-6">
              {/* Headings */}
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                  RESEARCH WORKSPACE
                </h2>
                <p className="text-xs text-gray-600 mt-1 uppercase font-semibold">
                  Execute cognitive queries to trigger the multi-agent pipeline.
                </p>
              </div>

              {/* Main Search Input */}
              <div className="bg-white border border-gray-200 p-6 rounded-[2px] shadow-sm">
                <span className="text-[10px] font-bold tracking-widest text-[#FF6B00] uppercase block mb-2">
                  ENTER B2B ICP RESEARCH SPECIFICATION:
                </span>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    placeholder="Describe target accounts and signals (e.g. Manufacturing companies in Ontario using Salesforce...)"
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    className="flex-1 px-4 py-3 bg-white border border-gray-200 focus:border-[#FF6B00] outline-none text-sm rounded-[2px]"
                    suppressHydrationWarning={true}
                  />
                  <button
                    onClick={() => handleRunPrompt(promptInput)}
                    disabled={isSubmitting || !promptInput.trim()}
                    className="bg-[#FF6B00] hover:bg-[#E65100] text-white px-8 py-3 text-xs font-bold tracking-widest rounded-[2px] transition-colors uppercase whitespace-nowrap flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        SPINNING UP AGENTS... <Loader2 size={14} className="animate-spin" />
                      </>
                    ) : (
                      <>
                        RUN SEARCH PIPELINE <Play size={12} />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Selected Job Workspace Panel */}
              {activeJob ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Job Details & Pipeline Visualizer */}
                  <div className="bg-white border border-gray-200 p-5 rounded-[2px] lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <div>
                        <span className="text-[9px] bg-gray-100 text-gray-600 px-1.5 py-0.5 font-bold uppercase rounded-[2px]">
                          JOB ID: {activeJob.id}
                        </span>
                        <h3 className="text-sm font-bold text-[#111111] mt-1 max-w-lg">
                          "{activeJob.prompt}"
                        </h3>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 block">Status</span>
                        <span className={`text-[10px] font-black uppercase ${activeJob.status === 'completed' ? 'text-green-600' : 'text-[#0084FF] animate-pulse'}`}>
                          {activeJob.status}
                        </span>
                      </div>
                    </div>

                    {/* Progress indicator */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-bold text-gray-600">
                        <span>ORCHESTRATOR PIPELINE PROGRESS</span>
                        <span>{activeJob.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-[#FF6B00] h-full transition-all duration-500" 
                          style={{ width: `${activeJob.progress}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Agent Run Node Visualization */}
                    <div className="space-y-4">
                      <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase block">
                        PIPELINE AGENT NODES
                      </span>
                      
                      {/* Node boxes */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                          { name: 'Research Agent', key: 'research_agent', desc: 'Queries Context.dev and parses sources.' },
                          { name: 'Company Discovery', key: 'company_discovery', desc: 'Validates and filters target ICP accounts.' },
                          { name: 'Contact Discovery', key: 'contact_discovery', desc: 'Locates executives and creates roles.' },
                          { name: 'Data Enrichment', key: 'data_enrichment', desc: 'Fills details and validates email routes.' },
                          { name: 'Lead Scoring', key: 'lead_scoring', desc: 'Applies buyer intent and alignment scoring.' },
                          { name: 'CRM Mapping', key: 'crm_mapping', desc: 'Converts lead data schemas to Salesforce layout.' },
                          { name: 'Export Agent', key: 'export_agent', desc: 'Assembles CSV/Excel export datasets.' }
                        ].map((node, idx) => {
                          // Try to match agent status
                          // Since we populate runs, let's hardcode based on progress for simplicity
                          let status: 'pending' | 'running' | 'completed' = 'pending';
                          if (activeJob.status === 'completed') status = 'completed';
                          else {
                            const stepsCount = activeJob.progress / 15;
                            if (idx < Math.floor(stepsCount)) status = 'completed';
                            else if (idx === Math.floor(stepsCount)) status = 'running';
                          }

                          return (
                            <div 
                              key={node.key}
                              className={`p-3 border rounded-[2px] flex items-center justify-between ${
                                status === 'completed' 
                                  ? 'border-green-200 bg-green-50/20' 
                                  : status === 'running'
                                  ? 'border-[#0084FF] bg-[#0084FF]/5'
                                  : 'border-gray-200 bg-white'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <span className="text-xs font-bold text-gray-800">{node.name}</span>
                                <p className="text-[10px] text-gray-500 line-clamp-1">{node.desc}</p>
                              </div>
                              <div>
                                {status === 'completed' && <CheckCircle2 size={16} className="text-green-600 shrink-0" />}
                                {status === 'running' && <Loader2 size={16} className="text-[#0084FF] animate-spin shrink-0" />}
                                {status === 'pending' && <div className="w-4 h-4 rounded-full border border-gray-300 shrink-0"></div>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Discovered Leads Summary */}
                    {activeJob.status === 'completed' && (
                      <div className="bg-gray-50 p-4 border border-gray-200 rounded-[2px] flex items-center justify-between">
                        <div className="text-xs text-gray-700">
                          Discovered <strong className="text-[#111111]">{activeJob.total_companies_found} companies</strong> and <strong className="text-[#111111]">{activeJob.total_contacts_found} executive contacts</strong>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setActiveTab('leads')}
                            className="bg-[#FF6B00] hover:bg-[#E65100] text-white px-4 py-2 text-[10px] font-bold tracking-widest rounded-[2px] transition-colors uppercase"
                          >
                            EXPLORE LEADS
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Live Orchestrator Terminal Logs */}
                  <div className="bg-[#111111] text-gray-300 font-mono text-xs p-5 rounded-[3px] border border-gray-900 flex flex-col justify-between h-[500px]">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-3 shrink-0">
                      <span className="text-[10px] font-bold tracking-wider text-gray-500 uppercase">
                        COGNITIVE PIPELINE LOGS
                      </span>
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B00] animate-ping"></span>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-800">
                      <div>
                        <span className="text-[#FF6B00]">[SYSTEM]:</span> Initializing cognitive research queue...
                      </div>
                      <div>
                        <span className="text-[#FF6B00]">[SYSTEM]:</span> Target query received: "{activeJob.prompt}"
                      </div>
                      
                      {activeJob.progress >= 5 && (
                        <div>
                          <span className="text-[#0084FF]">[RESEARCH_AGENT]:</span> Authenticating Context.dev...
                        </div>
                      )}
                      
                      {activeJob.progress >= 15 && (
                        <div className="text-gray-400">
                          <span className="text-[#0084FF]">[RESEARCH_AGENT]:</span> Fetched web intelligence reports. Extracted keywords: manufacturing, industrial, Ontario.
                        </div>
                      )}

                      {activeJob.progress >= 30 && (
                        <div>
                          <span className="text-[#0084FF]">[DISCOVERY_AGENT]:</span> Filtered targets. Discovered {activeJob.total_companies_found} qualified accounts. Website checks completed.
                        </div>
                      )}

                      {activeJob.progress >= 50 && (
                        <div>
                          <span className="text-[#0084FF]">[CONTACT_AGENT]:</span> Resolving LinkedIn executive titles... discovered contacts matching seniority parameters.
                        </div>
                      )}

                      {activeJob.progress >= 70 && (
                        <div className="text-green-500">
                          <span className="text-green-400">[ENRICH_AGENT]:</span> Email address deliverability confirmed. Format checking completed.
                        </div>
                      )}

                      {activeJob.progress >= 85 && (
                        <div>
                          <span className="text-[#0084FF]">[SCORE_AGENT]:</span> Fit scoring matrices applied successfully. Weighted outputs loaded.
                        </div>
                      )}

                      {activeJob.progress >= 95 && (
                        <div>
                          <span className="text-[#0084FF]">[CRM_AGENT]:</span> Schema mapping done. Salesforce compatible record maps created.
                        </div>
                      )}

                      {activeJob.progress === 100 && (
                        <div className="text-green-400 font-bold">
                          [EXPORT_AGENT]: Export packages assembled successfully! Job completed.
                        </div>
                      )}
                      
                      <div ref={terminalEndRef}></div>
                    </div>

                    <div className="pt-3 border-t border-gray-800 mt-3 shrink-0 flex justify-between items-center text-[10px] text-gray-500">
                      <span>CONSOLE: ACTIVE</span>
                      <span>UTF-8</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-gray-200 p-12 text-center rounded-[2px]">
                  <AlertCircle className="mx-auto text-gray-400 mb-3" size={36} />
                  <h4 className="text-sm font-bold uppercase text-[#111111]">No jobs created yet</h4>
                  <p className="text-xs text-gray-500 mt-1">Enter a prompt above to launch a new multi-agent search.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: 3. LEAD EXPLORER */}
          {activeTab === 'leads' && (
            <div className="p-6 space-y-6">
              {/* Headings */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                    LEAD EXPLORER
                  </h2>
                  <p className="text-xs text-gray-600 mt-1 uppercase font-semibold">
                    Review qualified accounts side-by-side with executive contacts.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">Job Run:</span>
                    <select
                      value={selectedJobId}
                      onChange={(e) => setSelectedJobId(e.target.value)}
                      className="pl-20 pr-8 py-2 bg-white border border-gray-200 outline-none text-xs font-bold uppercase rounded-[2px]"
                    >
                      {jobs.map(j => (
                        <option key={j.id} value={j.id}>{j.id} - {j.prompt.substring(0, 30)}...</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Data layout split */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* List of Companies */}
                <div className="bg-white border border-gray-200 rounded-[2px] lg:col-span-2 overflow-hidden">
                  <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                    <span className="text-xs font-black tracking-wider text-gray-700 uppercase">
                      DISCOVERED COMPANIES
                    </span>
                    <span className="text-[10px] bg-gray-200 text-gray-700 px-2 py-0.5 font-bold rounded-[2px]">
                      {activeJobCompanies.length} ACCOUNTS
                    </span>
                  </div>

                  <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
                    {activeJobCompanies.length > 0 ? (
                      activeJobCompanies.map((comp) => (
                        <div 
                          key={comp.id}
                          onClick={() => setSelectedCompany(comp)}
                          className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                            selectedCompany?.id === comp.id ? 'bg-gray-50 border-l-4 border-l-[#FF6B00]' : ''
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-sm font-bold text-[#111111]">{comp.company_name}</h4>
                              <span className="text-xs text-gray-500">{comp.website}</span>
                            </div>
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-[2px] border ${
                              comp.lead_score >= 90 
                                ? 'bg-red-50 text-red-700 border-red-200' 
                                : comp.lead_score >= 80 
                                ? 'bg-orange-50 text-[#FF6B00] border-orange-200' 
                                : 'bg-gray-100 text-gray-600 border-gray-200'
                            }`}>
                              SCORE: {comp.lead_score}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-[1px] font-semibold">{comp.industry}</span>
                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-[1px] font-semibold">{comp.employee_count} Employees</span>
                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-[1px] font-semibold">{comp.revenue} Revenue</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-xs text-gray-400">
                        No companies discovered for this job yet. Complete the search execution in the workspace.
                      </div>
                    )}
                  </div>
                </div>

                {/* Company detail slider panel */}
                <div className="bg-white border border-gray-200 rounded-[2px] p-5 flex flex-col justify-between min-h-[500px]">
                  {selectedCompany ? (
                    <div className="space-y-6">
                      <div className="border-b border-gray-100 pb-4">
                        <span className="text-[9px] bg-[#0084FF]/10 text-[#0084FF] px-2 py-0.5 font-bold uppercase rounded-[2px] inline-block mb-2">
                          COMPANY INSIGHTS
                        </span>
                        <h3 className="text-lg font-black text-[#111111] uppercase tracking-tight">
                          {selectedCompany.company_name}
                        </h3>
                        <a 
                          href={`https://${selectedCompany.website}`}
                          target="_blank" 
                          rel="noreferrer"
                          className="text-xs text-[#0084FF] hover:underline flex items-center gap-0.5 mt-1"
                        >
                          {selectedCompany.website} <ExternalLink size={10} />
                        </a>
                      </div>

                      {/* Stats details */}
                      <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                        <div>
                          <span className="text-gray-400 block uppercase text-[9px] font-bold">Industry</span>
                          <span className="font-semibold text-gray-800">{selectedCompany.industry}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block uppercase text-[9px] font-bold">Funding</span>
                          <span className="font-semibold text-gray-800">{selectedCompany.funding}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block uppercase text-[9px] font-bold">HQ Location</span>
                          <span className="font-semibold text-gray-800">{selectedCompany.headquarters}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block uppercase text-[9px] font-bold">Revenue</span>
                          <span className="font-semibold text-gray-800">{selectedCompany.revenue}</span>
                        </div>
                      </div>

                      {/* Tech Stack */}
                      <div className="space-y-1.5">
                        <span className="text-gray-400 block uppercase text-[9px] font-bold">Detected Technologies</span>
                        <div className="flex flex-wrap gap-1">
                          {selectedCompany.technologies.map((tech, i) => (
                            <span key={i} className="bg-gray-100 border border-gray-200 text-gray-700 px-2 py-0.5 rounded-[1px] text-[10px] font-medium">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Growth Signals */}
                      <div className="space-y-1.5">
                        <span className="text-gray-400 block uppercase text-[9px] font-bold">Growth triggers</span>
                        <div className="space-y-1">
                          {selectedCompany.growth_signals.map((sig, i) => (
                            <div key={i} className="text-xs text-gray-700 flex items-start gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] mt-1.5 shrink-0"></span>
                              <span>{sig}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Contacts associated */}
                      <div className="space-y-2 border-t border-gray-100 pt-4">
                        <span className="text-gray-400 block uppercase text-[9px] font-bold mb-2">DISCOVERED CONTACTS</span>
                        {contacts.filter(c => c.company_id === selectedCompany.id).map(contact => (
                          <div key={contact.id} className="bg-[#f8f9fa] border border-gray-200 p-3 rounded-[2px] space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-gray-800">{contact.first_name} {contact.last_name}</span>
                              <span className="text-[9px] bg-green-50 text-green-700 px-1 font-bold rounded-[1px] uppercase">
                                Score: {contact.decision_maker_score}
                              </span>
                            </div>
                            <div className="text-[10px] text-gray-500">
                              <div>{contact.job_title} ({contact.department})</div>
                              <div className="mt-1 font-semibold text-gray-700">{contact.email}</div>
                              <div className="text-gray-400">{contact.phone}</div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Actions */}
                      <div className="border-t border-gray-100 pt-4 space-y-2">
                        <button
                          onClick={() => handleEnrichRecord(selectedCompany.id, 'company')}
                          disabled={enrichingRecordId === selectedCompany.id}
                          className="w-full text-center bg-[#0084FF] hover:bg-[#3A99FF] text-white py-2 text-[10px] font-bold tracking-widest uppercase rounded-[2px] transition-colors flex items-center justify-center gap-1"
                        >
                          {enrichingRecordId === selectedCompany.id ? (
                            <>ENRICHING RECORD... <Loader2 size={12} className="animate-spin" /></>
                          ) : (
                            <>ENRICH COMPANY INFO</>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-xs text-gray-400 my-auto">
                      Select a company from the list to view enriched executive profiles, technologies, and growth signals.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 4. COMPANY EXPLORER */}
          {activeTab === 'companies' && (
            <div className="p-6 space-y-6">
              {/* Headings */}
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                  COMPANY EXPLORER
                </h2>
                <p className="text-xs text-gray-600 mt-1 uppercase font-semibold">
                  Global database of qualified accounts discovered by agents.
                </p>
              </div>

              {/* Table list */}
              <div className="bg-white border border-gray-200 rounded-[2px] overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      <th className="p-4">Company Name</th>
                      <th className="p-4">Website</th>
                      <th className="p-4">Industry</th>
                      <th className="p-4">Employees</th>
                      <th className="p-4">HQ Location</th>
                      <th className="p-4">Lead Score</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {companies.map((comp) => (
                      <tr key={comp.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4 font-bold text-[#111111]">{comp.company_name}</td>
                        <td className="p-4 text-gray-500">{comp.website}</td>
                        <td className="p-4 text-gray-600">{comp.industry}</td>
                        <td className="p-4 text-gray-700">{comp.employee_count}</td>
                        <td className="p-4 text-gray-600">{comp.headquarters}</td>
                        <td className="p-4">
                          <span className="bg-orange-50 border border-orange-200 text-[#FF6B00] px-1.5 py-0.5 rounded-[1px] font-bold">
                            {comp.lead_score}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleEnrichRecord(comp.id, 'company')}
                            className="text-[10px] text-[#0084FF] hover:text-[#3A99FF] font-bold uppercase tracking-wider"
                          >
                            Enrich
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 5. CONTACT EXPLORER */}
          {activeTab === 'contacts' && (
            <div className="p-6 space-y-6">
              {/* Headings */}
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                  CONTACT EXPLORER
                </h2>
                <p className="text-xs text-gray-600 mt-1 uppercase font-semibold">
                  Database of discovered key decision-makers and executive profiles.
                </p>
              </div>

              {/* Table list */}
              <div className="bg-white border border-gray-200 rounded-[2px] overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                      <th className="p-4">Name</th>
                      <th className="p-4">Title</th>
                      <th className="p-4">Department</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">Seniority</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {contacts.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4 font-bold text-[#111111]">{c.first_name} {c.last_name}</td>
                        <td className="p-4 text-gray-700">{c.job_title}</td>
                        <td className="p-4 text-gray-600">{c.department}</td>
                        <td className="p-4 text-[#0084FF] font-semibold">{c.email}</td>
                        <td className="p-4 text-gray-500">{c.phone}</td>
                        <td className="p-4 text-gray-600 uppercase font-semibold text-[10px]">{c.seniority}</td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleEnrichRecord(c.id, 'contact')}
                            className="text-[10px] text-[#0084FF] hover:text-[#3A99FF] font-bold uppercase tracking-wider"
                          >
                            Enrich
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 6. AGENT MONITOR */}
          {activeTab === 'monitor' && (
            <div className="p-6 space-y-6">
              {/* Headings */}
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                  AGENT EXECUTION MONITOR
                </h2>
                <p className="text-xs text-gray-600 mt-1 uppercase font-semibold">
                  Track health, activity, and diagnostic logs across B2B agents.
                </p>
              </div>

              {/* Status Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Agent Health List */}
                <div className="bg-white border border-gray-200 rounded-[2px] p-5 space-y-4">
                  <span className="text-xs font-black tracking-wider text-gray-700 uppercase block border-b border-gray-200 pb-2">
                    AGENT DIRECTORY
                  </span>
                  
                  <div className="space-y-3">
                    {[
                      { name: 'Research Agent', key: 'research_agent', credits: 1 },
                      { name: 'Company Discovery', key: 'company_discovery', credits: 1 },
                      { name: 'Contact Discovery', key: 'contact_discovery', credits: 2 },
                      { name: 'Data Enrichment', key: 'data_enrichment', credits: 1 },
                      { name: 'Lead Scoring', key: 'lead_scoring', credits: 0.5 },
                      { name: 'CRM Mapping', key: 'crm_mapping', credits: 0.5 },
                      { name: 'Export Agent', key: 'export_agent', credits: 0 }
                    ].map(agent => (
                      <div key={agent.key} className="flex justify-between items-center p-3 bg-gray-50 border border-gray-200 rounded-[2px]">
                        <div>
                          <span className="text-xs font-bold text-gray-800">{agent.name}</span>
                          <span className="block text-[9px] text-gray-400 uppercase">Cost: {agent.credits} credits/run</span>
                        </div>
                        <span className="text-[9px] bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-[1px] uppercase font-bold">
                          ACTIVE
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Job queue status */}
                <div className="bg-white border border-gray-200 rounded-[2px] p-5 lg:col-span-2 space-y-4">
                  <span className="text-xs font-black tracking-wider text-gray-700 uppercase block border-b border-gray-200 pb-2">
                    HISTORICAL AGENT RUN LOGS
                  </span>
                  
                  <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto space-y-3">
                    {jobs.map(job => (
                      <div key={job.id} className="pt-3">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-[#FF6B00]">RUN FOR {job.id}</span>
                          <span className="text-gray-400">{new Date(job.created_at).toLocaleString()}</span>
                        </div>
                        <div className="bg-gray-900 text-gray-300 font-mono text-[10px] p-3 rounded-[2px] mt-2 max-h-[150px] overflow-y-auto whitespace-pre-wrap">
                          [SYSTEM]: Triggered pipeline run for prompt "{job.prompt}"...
                          {job.status === 'completed' ? (
                            <>
                              \n[RESEARCH]: Found web references. Extracted manufacturing entities.
                              \n[DISCOVERY]: Extracted qualified domains.
                              \n[CONTACTS]: Discovered key executive titles.
                              \n[MAPPING]: Salesforce mappings done. Completed.
                            </>
                          ) : (
                            <>
                              \n[RESEARCH]: Querying Context.dev search indexes...
                              \n[DISCOVERY]: Analyzing signals...
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 7. EXPORTS */}
          {activeTab === 'exports' && (
            <div className="p-6 space-y-6">
              {/* Headings */}
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                  EXPORT CENTER
                </h2>
                <p className="text-xs text-gray-600 mt-1 uppercase font-semibold">
                  Generate and download custom formats compatible with major CRMs.
                </p>
              </div>

              {/* Grid of export jobs */}
              <div className="bg-white border border-gray-200 rounded-[2px] overflow-hidden">
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                  <span className="text-xs font-black tracking-wider text-gray-700 uppercase">
                    SELECT JOB RUN FOR DOWNLOAD
                  </span>
                </div>
                <div className="divide-y divide-gray-200">
                  {jobs.map(job => (
                    <div key={job.id} className="p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                      <div className="space-y-1">
                        <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 font-bold uppercase rounded-[2px]">
                          {job.id}
                        </span>
                        <p className="text-xs font-bold text-[#111111]">{job.prompt}</p>
                        <span className="text-[10px] text-gray-400 block">
                          Discovered: {job.total_companies_found} companies, {job.total_contacts_found} contacts
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleExportData(job.id, 'csv')}
                          className="bg-gray-100 hover:bg-[#FF6B00] hover:text-white border border-gray-300 py-1.5 px-3 text-[10px] font-bold tracking-wider uppercase rounded-[2px] transition-colors flex items-center gap-1"
                        >
                          <Download size={12} /> Standard CSV
                        </button>
                        <button
                          onClick={() => handleExportData(job.id, 'excel')}
                          className="bg-gray-100 hover:bg-[#FF6B00] hover:text-white border border-gray-300 py-1.5 px-3 text-[10px] font-bold tracking-wider uppercase rounded-[2px] transition-colors flex items-center gap-1"
                        >
                          <Download size={12} /> Excel Sheet
                        </button>
                        <button
                          onClick={() => handleExportData(job.id, 'salesforce')}
                          className="bg-[#0084FF]/10 text-[#0084FF] hover:bg-[#0084FF] hover:text-white border border-[#0084FF]/20 py-1.5 px-3 text-[10px] font-bold tracking-wider uppercase rounded-[2px] transition-colors flex items-center gap-1"
                        >
                          <Share2 size={12} /> Salesforce Import CSV
                        </button>
                        <button
                          onClick={() => handleExportData(job.id, 'hubspot')}
                          className="bg-orange-50 text-orange-700 hover:bg-orange-600 hover:text-white border border-orange-200 py-1.5 px-3 text-[10px] font-bold tracking-wider uppercase rounded-[2px] transition-colors flex items-center gap-1"
                        >
                          <Share2 size={12} /> HubSpot Import CSV
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 8. SALESFORCE INTEGRATION */}
          {activeTab === 'salesforce' && (
            <div className="p-6 space-y-6">
              {/* Headings */}
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                  SALESFORCE SYNC SETTINGS
                </h2>
                <p className="text-xs text-gray-600 mt-1 uppercase font-semibold">
                  Manage Salesforce CRM API connections and direct loading pipelines.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Integration card */}
                <div className="bg-white border border-gray-200 p-6 rounded-[2px] space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black tracking-wider text-gray-700 uppercase">
                      SALESFORCE CRM STATUS
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 border uppercase rounded-[2px] ${
                      sfConnected 
                        ? 'bg-green-50 text-green-700 border-green-200' 
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}>
                      {sfConnected ? 'CONNECTED' : 'DISCONNECTED'}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed">
                    Connecting Salesforce permits the platform CRM Mapping agent to directly update Salesforce Lead objects and Account tables using OAuth API routes.
                  </p>

                  <button
                    onClick={handleConnectSalesforce}
                    disabled={sfAuthLoading}
                    className={`w-full py-3 text-xs font-bold tracking-widest uppercase rounded-[2px] transition-all flex items-center justify-center gap-1.5 ${
                      sfConnected 
                        ? 'border border-red-300 text-red-600 hover:bg-red-50' 
                        : 'bg-[#FF6B00] text-white hover:bg-[#E65100]'
                    }`}
                  >
                    {sfAuthLoading ? (
                      <>AUTHORIZING... <Loader2 size={12} className="animate-spin" /></>
                    ) : sfConnected ? (
                      <>DISCONNECT SALESFORCE CONNECTION</>
                    ) : (
                      <>CONNECT TO SALESFORCE</>
                    )}
                  </button>
                </div>

                {/* Direct Sync launcher */}
                <div className="bg-white border border-gray-200 p-6 rounded-[2px] lg:col-span-2 space-y-4">
                  <span className="text-xs font-black tracking-wider text-gray-700 uppercase block border-b border-gray-100 pb-2">
                    ACTIVE DIRECT SYNC PIPELINE
                  </span>

                  <p className="text-xs text-gray-500">
                    Push leads from any completed research job directly into your Salesforce instance. Duplicates are filtered based on email and website signatures.
                  </p>

                  <div className="space-y-4">
                    {jobs.filter(j => j.status === 'completed').map(job => (
                      <div key={job.id} className="flex justify-between items-center p-4 bg-gray-50 border border-gray-200 rounded-[2px]">
                        <div>
                          <span className="text-[10px] bg-gray-200 text-gray-700 px-1.5 py-0.5 font-bold uppercase rounded-[2px]">
                            {job.id}
                          </span>
                          <p className="text-xs font-bold text-gray-800 mt-1">{job.prompt}</p>
                          <span className="text-[10px] text-gray-400 block">{job.total_contacts_found} leads to sync</span>
                        </div>

                        <button
                          onClick={() => handleSalesforceSync(job.id)}
                          disabled={syncingJobId === job.id}
                          className="bg-[#0084FF] hover:bg-[#3A99FF] text-white py-2 px-4 text-[10px] font-bold tracking-widest uppercase rounded-[2px] transition-colors flex items-center gap-1"
                        >
                          {syncingJobId === job.id ? (
                            <>SYNCING... <Loader2 size={12} className="animate-spin" /></>
                          ) : (
                            <>SYNC NOW</>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 9. SETTINGS & BILLING */}
          {activeTab === 'settings' && (
            <div className="p-6 space-y-6">
              {/* Headings */}
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#111111] uppercase">
                  SETTINGS & SUBSCRIPTIONS
                </h2>
                <p className="text-xs text-gray-600 mt-1 uppercase font-semibold">
                  Manage organization plans, API keys, and credit allocations.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Credit allocation card */}
                <div className="bg-white border border-gray-200 p-6 rounded-[2px] space-y-6">
                  <span className="text-xs font-black tracking-wider text-gray-700 uppercase block border-b border-gray-100 pb-2">
                    PLAN USAGE
                  </span>

                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs font-bold text-gray-700">
                        <span>MONTHLY CREDITS</span>
                        <span>420 / 1000 Used</span>
                      </div>
                      <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden mt-1">
                        <div className="bg-[#FF6B00] h-full" style={{ width: '42%' }}></div>
                      </div>
                    </div>

                    <div className="bg-[#f8f9fa] p-3 border border-gray-200 rounded-[2px] text-xs text-gray-500">
                      Reset Date: <strong>July 1, 2026</strong>. Growth plan tier active.
                    </div>
                  </div>
                </div>

                {/* API Key management */}
                <div className="bg-white border border-gray-200 p-6 rounded-[2px] lg:col-span-2 space-y-4">
                  <span className="text-xs font-black tracking-wider text-gray-700 uppercase block border-b border-gray-100 pb-2">
                    DEVELOPER API CONFIGURATION
                  </span>

                  <div className="space-y-4 text-xs">
                    <div>
                      <span className="font-bold text-gray-700 block mb-1">Context.dev API Key</span>
                      <input 
                        type="password"
                        value="ctxt_secret_eedd2dcaaf354b24914cd46d819d12f4"
                        disabled
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-[2px] font-mono text-gray-600"
                      />
                      <span className="text-[10px] text-gray-400 mt-1 block">Context.dev auth key is managed securely in the server config.</span>
                    </div>

                    <div>
                      <span className="font-bold text-gray-700 block mb-1">Supabase DB URL</span>
                      <input 
                        type="text"
                        value="postgresql://postgres:********@db.supabase.co:5432/postgres"
                        disabled
                        className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-[2px] font-mono text-gray-400"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function Dashboard() {
  return (
    <React.Suspense fallback={
      <div className="flex-1 flex items-center justify-center bg-[#f8f9fa] text-xs font-bold uppercase p-12 text-[#111111] font-sans">
        <Loader2 size={16} className="animate-spin text-[#FF6B00] mr-2" /> Loading Dashboard Workspace...
      </div>
    }>
      <DashboardContent />
    </React.Suspense>
  );
}
