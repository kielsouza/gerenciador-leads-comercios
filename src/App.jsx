import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ScraperView from './components/ScraperView';
import KanbanBoard from './components/KanbanBoard';
import AnalyticsView from './components/AnalyticsView';
import { INITIAL_PORTFOLIO_LEADS } from './data/initialLeads';
import { CheckCircle2, Target } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'leadhunter_b2b_portfolio_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState('scraper');
  const [portfolioLeads, setPortfolioLeads] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_PORTFOLIO_LEADS;
    } catch (e) {
      return INITIAL_PORTFOLIO_LEADS;
    }
  });

  const [toastMessage, setToastMessage] = useState(null);

  // Save to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(portfolioLeads));
    } catch (e) {
      console.error('Erro ao salvar no localStorage:', e);
    }
  }, [portfolioLeads]);

  const showNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleAddToPortfolio = (newLeads) => {
    const existingIds = new Set(portfolioLeads.map(l => l.id));
    const uniqueNew = newLeads.filter(l => !existingIds.has(l.id));

    if (uniqueNew.length === 0) {
      showNotification('Os leads selecionados já estão na sua carteira!');
      return;
    }

    const updated = [...uniqueNew, ...portfolioLeads];
    setPortfolioLeads(updated);
    showNotification(`🎉 ${uniqueNew.length} lead${uniqueNew.length > 1 ? 's' : ''} adicionado${uniqueNew.length > 1 ? 's' : ''} à sua Carteira!`);
  };

  const handleUpdateLead = (leadId, updates) => {
    setPortfolioLeads(prev =>
      prev.map(lead => (lead.id === leadId ? { ...lead, ...updates } : lead))
    );
  };

  const handleDeleteLead = (leadId) => {
    setPortfolioLeads(prev => prev.filter(lead => lead.id !== leadId));
    showNotification('Lead removido da carteira.');
  };

  // Metrics for Navbar
  const totalPipelineValue = portfolioLeads.reduce((acc, curr) => acc + (curr.dealValue || 0), 0);
  const wonValue = portfolioLeads
    .filter(l => l.stage === 'Fechado')
    .reduce((acc, curr) => acc + (curr.dealValue || 0), 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Toast Floating Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-cyan-500 text-slate-950 px-4 py-3 rounded-xl shadow-2xl font-bold text-xs flex items-center space-x-2 animate-bounce border border-cyan-300">
          <CheckCircle2 className="w-5 h-5 text-slate-950" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        portfolioLeadsCount={portfolioLeads.length}
        totalPipelineValue={totalPipelineValue}
        wonValue={wonValue}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'scraper' && (
          <ScraperView
            onAddToPortfolio={handleAddToPortfolio}
            portfolioLeads={portfolioLeads}
          />
        )}

        {activeTab === 'kanban' && (
          <KanbanBoard
            portfolioLeads={portfolioLeads}
            onUpdateLead={handleUpdateLead}
            onDeleteLead={handleDeleteLead}
            onSwitchToScraper={() => setActiveTab('scraper')}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            portfolioLeads={portfolioLeads}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <p>LeadHunter B2B — Plataforma de Gerenciamento de Leads, Scraper Geográfico & Funil de Vendas</p>
      </footer>
    </div>
  );
}
