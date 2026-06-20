'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Search, ArrowRight, Zap, Target, Users, Database, Sparkles, 
  Shield, CheckCircle2, ChevronRight, BarChart3, HelpCircle, 
  ArrowUpRight, RefreshCw, Layers
} from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  
  const samplePrompts = [
    "Find active US Federal government RFPs on SAM.gov seeking EHSQ (Environment, Health, Safety, and Quality) software solutions.",
    "Find chemical manufacturing companies in North America with recent OSHA violations seeking safety compliance upgrades.",
    "Find municipal and state agencies in the US with open bids/RFPs for environmental monitoring and reporting software.",
    "Find aerospace or defense contractors in the US needing EHSQ software due to new AS9100 quality compliance audits."
  ];

  const handlePromptSelect = (prompt: string) => {
    setSearchQuery(prompt);
  };

  const handleLaunchSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    // Redirect to dashboard with query param
    router.push(`/dashboard?prompt=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="flex-1 flex flex-col bg-white text-[#111111] antialiased selection:bg-[#FF6B00] selection:text-white">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <div className="w-8 h-8 bg-[#FF6B00] flex items-center justify-center rounded-[2px] font-bold text-white text-lg">
              C
            </div>
            <span className="font-extrabold text-xl tracking-tight text-[#111111]">
              CORITY<span className="text-[#FF6B00]">.AI</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold tracking-wide text-gray-600">
            <a href="#features" className="hover:text-[#FF6B00] transition-colors">FEATURES</a>
            <a href="#workflow" className="hover:text-[#FF6B00] transition-colors">AGENTS</a>
            <a href="#pricing" className="hover:text-[#FF6B00] transition-colors">PRICING</a>
            <a href="#faq" className="hover:text-[#FF6B00] transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard" 
              className="text-xs font-bold tracking-widest text-[#111111] hover:text-[#FF6B00] transition-colors uppercase flex items-center gap-1"
            >
              SIGN IN
            </Link>
            <Link 
              href="/dashboard" 
              className="bg-[#FF6B00] hover:bg-[#E65100] text-white px-5 py-2 text-xs font-bold tracking-widest rounded-[2px] transition-colors uppercase flex items-center gap-1.5"
            >
              LAUNCH CONSOLE <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-12 pb-24 border-b border-gray-200 overflow-hidden">
        {/* Animated Accent Grid */}
        <div className="absolute inset-0 -z-10 opacity-30 bg-[linear-gradient(to_right,#f3f4f6_1px,transparent_1px),linear-gradient(to_bottom,#f3f4f6_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -z-10 w-96 h-96 bg-[#0084FF]/5 rounded-full blur-3xl"></div>

        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-4xl">
            {/* Tagline */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-100 border border-gray-200 rounded-[2px] mb-8">
              <Sparkles size={14} className="text-[#0084FF]" />
              <span className="text-[10px] font-bold tracking-widest text-gray-600 uppercase">
                COGNITIVE SEARCH & LEAD ENRICHMENT ENGINE
              </span>
            </div>

            {/* Title */}
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#111111] leading-[1.08] mb-6 left-aligned">
              AI-POWERED LEAD GENERATION & <br className="hidden sm:inline" />
              DATA ENRICHMENT.
            </h1>

            {/* Subtitle */}
            <p className="text-lg text-gray-600 max-w-2xl mb-10 leading-relaxed font-normal">
              Replicate Apollo, ZoomInfo, Clay, and Perplexity in a single unified multi-agent workflow. 
              Search the live web using Context.dev intelligence to discover high-intent companies, extract executive contacts, score opportunities, and sync direct to Salesforce.
            </p>

            {/* Interactive Search Console */}
            <div className="bg-[#f8f9fa] border border-gray-200 p-6 rounded-[3px] shadow-sm mb-8">
              <form onSubmit={handleLaunchSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Ask anything, e.g., Find active US Federal government RFPs on SAM.gov seeking EHSQ software..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 focus:border-[#FF6B00] outline-none text-sm text-[#111111] rounded-[2px] transition-colors"
                    suppressHydrationWarning={true}
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#FF6B00] hover:bg-[#E65100] text-white px-8 py-3.5 text-xs font-bold tracking-widest rounded-[2px] transition-colors uppercase whitespace-nowrap flex items-center justify-center gap-2"
                  suppressHydrationWarning={true}
                >
                  RUN INTELLIGENCE WORKFLOW <Zap size={14} />
                </button>
              </form>

              {/* Sample Quick-Click Prompts */}
              <div className="mt-5">
                <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase block mb-3">
                  OR TRY A DEMO PROMPT BELOW:
                </span>
                <div className="flex flex-wrap gap-2">
                  {samplePrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handlePromptSelect(prompt)}
                      className={`text-left text-xs px-3 py-2 border rounded-[2px] transition-all max-w-full truncate ${
                        searchQuery === prompt
                          ? 'border-[#FF6B00] bg-white text-[#FF6B00] font-medium'
                          : 'border-gray-200 bg-white hover:border-gray-400 text-gray-600'
                      }`}
                      suppressHydrationWarning={true}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Trust Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-gray-100">
              <div>
                <span className="block text-2xl font-black text-[#111111]">100M+</span>
                <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase">
                  B2B COMPANIES TRACKED
                </span>
              </div>
              <div>
                <span className="block text-2xl font-black text-[#111111]">7 SEC</span>
                <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase">
                  AVG RESPONSE TIME
                </span>
              </div>
              <div>
                <span className="block text-2xl font-black text-[#111111]">98.7%</span>
                <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase">
                  EMAIL DELIVERABILITY
                </span>
              </div>
              <div>
                <span className="block text-2xl font-black text-[#FF6B00]">7 AGENTS</span>
                <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase">
                  WORKING SIMULTANEOUSLY
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-24 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-16">
            <span className="text-[10px] font-bold tracking-widest text-[#FF6B00] uppercase block mb-3">
              COGNITIVE CAPABILITIES
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#111111] uppercase">
              B2B INTELLIGENCE AT ENTERPRISE SCALE.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <div className="p-8 bg-[#f8f9fa] border border-gray-200 rounded-[2px] flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 bg-[#FF6B00]/10 flex items-center justify-center rounded-[2px] mb-6">
                  <Search className="text-[#FF6B00]" size={20} />
                </div>
                <h3 className="text-lg font-bold text-[#111111] uppercase tracking-tight mb-3">
                  Context.dev Web Research
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-6">
                  Extract deep real-time insights from company blogs, tech filings, regulatory reports, and open articles. Spot expansions and signal triggers instantly.
                </p>
              </div>
              <a href="#workflow" className="text-[10px] font-black tracking-widest text-gray-900 hover:text-[#FF6B00] transition-colors flex items-center gap-1.5 uppercase">
                EXPLORE RESEARCH AGENT →
              </a>
            </div>

            {/* Card 2 */}
            <div className="p-8 bg-[#f8f9fa] border border-gray-200 rounded-[2px] flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 bg-[#0084FF]/10 flex items-center justify-center rounded-[2px] mb-6">
                  <Users className="text-[#0084FF]" size={20} />
                </div>
                <h3 className="text-lg font-bold text-[#111111] uppercase tracking-tight mb-3">
                  Contact Discovery
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-6">
                  Identify executive leaders, direct reports, and key GTM decision-makers matching your specified seniority parameters. Generate valid B2B contact details.
                </p>
              </div>
              <a href="#workflow" className="text-[10px] font-black tracking-widest text-gray-900 hover:text-[#FF6B00] transition-colors flex items-center gap-1.5 uppercase">
                EXPLORE CONTACT AGENT →
              </a>
            </div>

            {/* Card 3 */}
            <div className="p-8 bg-[#f8f9fa] border border-gray-200 rounded-[2px] flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 bg-[#FF6B00]/10 flex items-center justify-center rounded-[2px] mb-6">
                  <Target className="text-[#FF6B00]" size={20} />
                </div>
                <h3 className="text-lg font-bold text-[#111111] uppercase tracking-tight mb-3">
                  Intent & Lead Scoring
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-6">
                  Grade leads automatically from 0-100. Calculate buyer affinity scores based on tech stack integration needs, active hiring campaigns, and structural growth.
                </p>
              </div>
              <a href="#workflow" className="text-[10px] font-black tracking-widest text-gray-900 hover:text-[#FF6B00] transition-colors flex items-center gap-1.5 uppercase">
                EXPLORE SCORING AGENT →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Agent Workflow Visualizer */}
      <section id="workflow" className="py-24 bg-[#f8f9fa] border-b border-gray-200 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-16">
            <span className="text-[10px] font-bold tracking-widest text-[#0084FF] uppercase block mb-3">
              PIPELINE EXECUTION
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#111111] uppercase">
              THE MULTI-AGENT PIPELINE IN ACTION.
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Every query triggers a sequential orchestrator that passes state down a chain of 7 B2B operations.
            </p>
          </div>

          {/* Workflow Graph UI */}
          <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 relative">
            {/* Step 1 */}
            <div className="bg-white border border-gray-200 p-5 rounded-[2px] relative flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 block mb-2">AGENT 01</span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0084FF] animate-pulse"></span>
                  Research Agent
                </h4>
                <p className="text-[11px] text-gray-500 leading-normal">
                  Scans Context.dev B2B web endpoints for accounts.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[9px] font-black tracking-wider text-gray-400 uppercase">STAGE: WEB</span>
                <ChevronRight size={14} className="text-gray-300 hidden lg:block" />
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-white border border-gray-200 p-5 rounded-[2px] relative flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 block mb-2">AGENT 02</span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Company Discovery
                </h4>
                <p className="text-[11px] text-gray-500 leading-normal">
                  Qualifies ICP fit, matches growth patterns.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[9px] font-black tracking-wider text-gray-400 uppercase">STAGE: ACCOUNT</span>
                <ChevronRight size={14} className="text-gray-300 hidden lg:block" />
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-white border border-gray-200 p-5 rounded-[2px] relative flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 block mb-2">AGENT 03</span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Contact Discovery
                </h4>
                <p className="text-[11px] text-gray-500 leading-normal">
                  Finds decision makers, maps job titles.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[9px] font-black tracking-wider text-gray-400 uppercase">STAGE: CONTACTS</span>
                <ChevronRight size={14} className="text-gray-300 hidden lg:block" />
              </div>
            </div>

            {/* Step 4 */}
            <div className="bg-white border border-gray-200 p-5 rounded-[2px] relative flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 block mb-2">AGENT 04</span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Data Enrichment
                </h4>
                <p className="text-[11px] text-gray-500 leading-normal">
                  Fills data fields, runs email deliverables.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[9px] font-black tracking-wider text-gray-400 uppercase">STAGE: ENRICH</span>
                <ChevronRight size={14} className="text-gray-300 hidden lg:block" />
              </div>
            </div>

            {/* Step 5 */}
            <div className="bg-white border border-gray-200 p-5 rounded-[2px] relative flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 block mb-2">AGENT 05</span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Lead Scoring
                </h4>
                <p className="text-[11px] text-gray-500 leading-normal">
                  Computes lead priority matrix (0-100).
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[9px] font-black tracking-wider text-gray-400 uppercase">STAGE: SCORE</span>
                <ChevronRight size={14} className="text-gray-300 hidden lg:block" />
              </div>
            </div>

            {/* Step 6 */}
            <div className="bg-white border border-gray-200 p-5 rounded-[2px] relative flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 block mb-2">AGENT 06</span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
                  CRM Mapping
                </h4>
                <p className="text-[11px] text-gray-500 leading-normal">
                  Maps outputs into Salesforce JSON schemas.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[9px] font-black tracking-wider text-gray-400 uppercase">STAGE: MAPPING</span>
                <ChevronRight size={14} className="text-gray-300 hidden lg:block" />
              </div>
            </div>

            {/* Step 7 */}
            <div className="bg-white border border-gray-200 p-5 rounded-[2px] relative flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 block mb-2">AGENT 07</span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FF6B00] mb-2">
                  CRM Sync / Export
                </h4>
                <p className="text-[11px] text-gray-500 leading-normal">
                  Generates CSV/Excel, pushes direct.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[9px] font-black tracking-wider text-gray-400 uppercase">STAGE: EXPORT</span>
                <ArrowUpRight size={14} className="text-[#FF6B00]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Salesforce Integration Showcase */}
      <section className="py-24 bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-[#FF6B00] uppercase block mb-3">
                INTEGRATIONS
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#111111] mb-6 uppercase">
                ONE-CLICK CRM SYNC.
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                Push qualified accounts and direct B2B contacts directly into Salesforce. The platform handles layout mappings, checks email validity, prevents duplicates, and populates custom growth trigger fields in Salesforce automatically.
              </p>
              
              <ul className="space-y-3.5 mb-8">
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle2 size={16} className="text-[#FF6B00]" />
                  <span>Map custom fields for technology stack configurations</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle2 size={16} className="text-[#FF6B00]" />
                  <span>OAuth 2.0 Secure connection validation</span>
                </li>
                <li className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle2 size={16} className="text-[#FF6B00]" />
                  <span>Real-time execution sync logs for audit reports</span>
                </li>
              </ul>

              <Link 
                href="/dashboard" 
                className="text-[10px] font-black tracking-widest text-[#111111] hover:text-[#FF6B00] transition-colors flex items-center gap-1 uppercase"
              >
                SEE CRM SETTINGS →
              </Link>
            </div>

            {/* Salesforce UI card mockup */}
            <div className="bg-[#f8f9fa] border border-gray-200 p-8 rounded-[3px]">
              <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-6">
                <div className="flex items-center gap-2">
                  <RefreshCw size={16} className="text-[#0084FF] animate-spin" />
                  <span className="text-[10px] font-bold tracking-wider text-gray-600 uppercase">
                    SALESFORCE ACTIVE SYNC
                  </span>
                </div>
                <span className="text-[9px] bg-green-50 text-green-700 font-bold px-2 py-0.5 border border-green-200 uppercase rounded-[2px]">
                  CONNECTED
                </span>
              </div>

              <div className="space-y-4">
                <div className="bg-white border border-gray-200 p-4 rounded-[2px]">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-[#111111]">Ontario Metal Stamping Corp</span>
                    <span className="text-[10px] text-gray-400">Account Record</span>
                  </div>
                  <div className="text-[11px] text-gray-500 grid grid-cols-2 gap-y-1">
                    <span>Website: ontariometalstamp.com</span>
                    <span>Industry: Manufacturing</span>
                    <span>Billing Country: Canada</span>
                    <span>Lead Score: 92/100</span>
                  </div>
                </div>

                <div className="bg-white border border-gray-200 p-4 rounded-[2px]">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-[#111111]">Robert McIntyre</span>
                    <span className="text-[10px] text-gray-400">Contact Record</span>
                  </div>
                  <div className="text-[11px] text-gray-500 grid grid-cols-2 gap-y-1">
                    <span>Title: Director of Ops</span>
                    <span>Email: r.mcintyre@ontario...</span>
                    <span>Status: Converted</span>
                    <span>Source: Cority AI Agent</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-[#f8f9fa] border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center mb-16">
            <span className="text-[10px] font-bold tracking-widest text-[#FF6B00] uppercase block mb-3">
              TRANSPARENT PLANS
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#111111] uppercase">
              PLANS FOR EVERY PIPELINE DEMAND.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Plan 1 */}
            <div className="bg-white border border-gray-200 p-8 rounded-[2px] flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase block mb-2">
                  DEVELOPER
                </span>
                <h3 className="text-2xl font-black text-[#111111] mb-2">FREE</h3>
                <p className="text-xs text-gray-500 leading-relaxed mb-6">
                  For individual testing, prototyping, and small campaign setups.
                </p>
                <div className="border-t border-gray-100 pt-6 space-y-4 mb-8">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-[#FF6B00]" />
                    <span>100 Credits / month</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-[#FF6B00]" />
                    <span>Basic Context.dev research</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-[#FF6B00]" />
                    <span>CSV & Excel Exports</span>
                  </div>
                </div>
              </div>
              <Link 
                href="/dashboard" 
                className="w-full text-center border border-gray-300 hover:border-gray-950 py-3 text-xs font-bold tracking-widest rounded-[2px] transition-colors uppercase"
              >
                START TESTING
              </Link>
            </div>

            {/* Plan 2 */}
            <div className="bg-white border-2 border-[#FF6B00] p-8 rounded-[2px] flex flex-col justify-between relative">
              <div className="absolute top-0 right-6 -translate-y-1/2 bg-[#FF6B00] text-white text-[8px] font-bold tracking-wider px-2 py-0.5 uppercase rounded-[1px]">
                RECOMMENDED
              </div>
              <div>
                <span className="text-[10px] font-bold tracking-widest text-[#FF6B00] uppercase block mb-2">
                  GROWTH
                </span>
                <h3 className="text-2xl font-black text-[#111111] mb-2">$149<span className="text-xs font-normal text-gray-400">/MO</span></h3>
                <p className="text-xs text-gray-500 leading-relaxed mb-6">
                  For growing GTM sales teams needing robust pipelines and CRM syncs.
                </p>
                <div className="border-t border-gray-100 pt-6 space-y-4 mb-8">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-[#FF6B00]" />
                    <span className="font-semibold text-gray-900">5,000 Credits / month</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-[#FF6B00]" />
                    <span>Deep Context.dev tech stack detection</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-[#FF6B00]" />
                    <span>Salesforce & HubSpot integrations</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-[#FF6B00]" />
                    <span>Automatic background agent logs</span>
                  </div>
                </div>
              </div>
              <Link 
                href="/dashboard" 
                className="w-full text-center bg-[#FF6B00] hover:bg-[#E65100] text-white py-3 text-xs font-bold tracking-widest rounded-[2px] transition-colors uppercase"
              >
                UPGRADE NOW
              </Link>
            </div>

            {/* Plan 3 */}
            <div className="bg-white border border-gray-200 p-8 rounded-[2px] flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase block mb-2">
                  ENTERPRISE
                </span>
                <h3 className="text-2xl font-black text-[#111111] mb-2">CUSTOM</h3>
                <p className="text-xs text-gray-500 leading-relaxed mb-6">
                  For enterprise compliance, volume credit structures, and customized CRM schemas.
                </p>
                <div className="border-t border-gray-100 pt-6 space-y-4 mb-8">
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-[#FF6B00]" />
                    <span>Unlimited Custom pipelines</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-[#FF6B00]" />
                    <span>Dedicated n8n private nodes</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle2 size={14} className="text-[#FF6B00]" />
                    <span>SLA & custom security protocols</span>
                  </div>
                </div>
              </div>
              <Link 
                href="/dashboard" 
                className="w-full text-center border border-gray-300 hover:border-gray-950 py-3 text-xs font-bold tracking-widest rounded-[2px] transition-colors uppercase"
              >
                CONTACT SALES
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-24 bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-[10px] font-bold tracking-widest text-[#FF6B00] uppercase block mb-3">
              KNOWLEDGE BASE
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#111111] uppercase">
              FREQUENTLY ASKED QUESTIONS.
            </h2>
          </div>

          <div className="space-y-6">
            <div className="p-6 bg-[#f8f9fa] border border-gray-200 rounded-[2px]">
              <h4 className="text-sm font-bold uppercase tracking-tight text-[#111111] mb-2 flex items-center gap-2">
                <HelpCircle size={16} className="text-[#FF6B00]" />
                How does Context.dev integrate with this platform?
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Context.dev serves as our core cognitive web research crawler. It queries the active web, processes company sites, extracts unstructured entity details, detects technology signatures, and outputs clean structured data schemas representing active company metadata.
              </p>
            </div>

            <div className="p-6 bg-[#f8f9fa] border border-gray-200 rounded-[2px]">
              <h4 className="text-sm font-bold uppercase tracking-tight text-[#111111] mb-2 flex items-center gap-2">
                <HelpCircle size={16} className="text-[#FF6B00]" />
                What happens if my prompt is highly specific?
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Our orchestrator breaks down any natural language instruction into multi-agent parameters: company industry, geography, employee scale limits, growth signals, and job openings. The pipeline filters and researches matching profiles recursively to ensure maximum precision.
              </p>
            </div>

            <div className="p-6 bg-[#f8f9fa] border border-gray-200 rounded-[2px]">
              <h4 className="text-sm font-bold uppercase tracking-tight text-[#111111] mb-2 flex items-center gap-2">
                <HelpCircle size={16} className="text-[#FF6B00]" />
                How secure is the Salesforce connection?
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                We utilize OAuth 2.0 verification protocols. Your Salesforce keys are stored in an encrypted database sandbox. We only request permissions necessary to write Lead, Account, and Contact schemas.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <div className="w-6 h-6 bg-[#FF6B00] flex items-center justify-center rounded-[2px] font-bold text-white text-sm">
              C
            </div>
            <span className="font-extrabold text-sm tracking-tight text-[#111111]">
              CORITY<span className="text-[#FF6B00]">.AI</span>
            </span>
          </Link>

          <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
            © 2026 CORITY.AI INC. ALL RIGHTS RESERVED.
          </div>
        </div>
      </footer>
    </div>
  );
}
