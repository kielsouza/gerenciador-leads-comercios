import React from 'react';
import { Target, Search, Kanban, BarChart3, Briefcase, DollarSign, Users, Award } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function Navbar({ activeTab, setActiveTab, portfolioLeadsCount, totalPipelineValue, wonValue }) {
  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('scraper')}>
            <div className="p-2.5 bg-gradient-to-tr from-cyan-600 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20 text-white font-bold">
              <Target className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 bg-clip-text text-transparent">
                  LeadHunter
                </span>
                <span className="bg-cyan-950 text-cyan-400 text-xs font-semibold px-2 py-0.5 rounded-full border border-cyan-800/50">
                  B2B CRM
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Scraper Geográfico & Funil de Vendas</p>
            </div>
          </div>

          {/* Quick Metrics Header Bar */}
          <div className="hidden lg:flex items-center space-x-6 bg-slate-950/60 px-4 py-1.5 rounded-xl border border-slate-800/80">
            <div className="flex items-center space-x-2 text-xs">
              <Users className="w-4 h-4 text-cyan-400" />
              <span className="text-slate-400">Carteira:</span>
              <span className="font-bold text-slate-200">{portfolioLeadsCount} leads</span>
            </div>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center space-x-2 text-xs">
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-400">Em Negociação:</span>
              <span className="font-bold text-emerald-400">{formatCurrency(totalPipelineValue)}</span>
            </div>
            <div className="h-4 w-px bg-slate-800" />
            <div className="flex items-center space-x-2 text-xs">
              <Award className="w-4 h-4 text-amber-400" />
              <span className="text-slate-400">Vendas Fechadas:</span>
              <span className="font-bold text-amber-400">{formatCurrency(wonValue)}</span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center space-x-1 sm:space-x-2">
            <button
              onClick={() => setActiveTab('scraper')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'scraper'
                  ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/25 font-bold'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">1. Buscador & Scraper</span>
              <span className="sm:hidden">Scraper</span>
            </button>

            <button
              onClick={() => setActiveTab('kanban')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold transition-all relative ${
                activeTab === 'kanban'
                  ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/25 font-bold'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Kanban className="w-4 h-4" />
              <span className="hidden sm:inline">2. Carteira & Funil</span>
              <span className="sm:hidden">Funil</span>
              {portfolioLeadsCount > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${activeTab === 'kanban' ? 'bg-slate-950 text-cyan-300' : 'bg-cyan-500 text-slate-950 font-bold'}`}>
                  {portfolioLeadsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'analytics'
                  ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/25 font-bold'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">3. Analytics</span>
              <span className="sm:hidden">Métricas</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
