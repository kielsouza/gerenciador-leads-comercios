import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Kanban, Plus, Search, Filter, Download, 
  Sparkles, CheckCircle2, AlertCircle, DollarSign, RefreshCw
} from 'lucide-react';
import LeadCard from './LeadCard';
import LeadModal from './LeadModal';
import { formatCurrency } from '../utils/formatters';
import { exportToCSV, exportToJSON } from '../utils/exportUtils';
import { NICHES } from '../data/niches';

export const STAGES = [
  { id: 'Prospecção', title: 'Prospecção', icon: '📥', color: 'border-blue-500/40 bg-blue-950/20' },
  { id: 'Primeiro Contato', title: 'Primeiro Contato', icon: '📞', color: 'border-yellow-500/40 bg-yellow-950/20' },
  { id: 'Proposta Enviada', title: 'Proposta Enviada', icon: '📄', color: 'border-purple-500/40 bg-purple-950/20' },
  { id: 'Negociação', title: 'Negociação', icon: '🤝', color: 'border-cyan-500/40 bg-cyan-950/20' },
  { id: 'Fechado', title: 'Fechado / Ganhou', icon: '✅', color: 'border-emerald-500/40 bg-emerald-950/20' },
  { id: 'Perdido', title: 'Perdido', icon: '❌', color: 'border-rose-500/40 bg-rose-950/20' }
];

export default function KanbanBoard({ portfolioLeads, onUpdateLead, onDeleteLead, onSwitchToScraper }) {
  const [activeModalLead, setActiveModalLead] = useState(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedNicheFilter, setSelectedNicheFilter] = useState('ALL');

  const handleMoveStage = (leadId, newStage) => {
    onUpdateLead(leadId, { stage: newStage });

    // Trigger confetti when moving to "Fechado"
    if (newStage === 'Fechado') {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  // Filter portfolio leads
  const filteredLeads = portfolioLeads.filter(lead => {
    const matchesSearch = (
      lead.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      lead.neighborhood.toLowerCase().includes(searchFilter.toLowerCase()) ||
      lead.contactPerson.toLowerCase().includes(searchFilter.toLowerCase())
    );
    const matchesNiche = selectedNicheFilter === 'ALL' || lead.nicheId === selectedNicheFilter;
    return matchesSearch && matchesNiche;
  });

  // Calculate totals per stage
  const getStageMetrics = (stageId) => {
    const stageLeads = filteredLeads.filter(l => l.stage === stageId);
    const totalVal = stageLeads.reduce((acc, curr) => acc + (curr.dealValue || 0), 0);
    return { count: stageLeads.length, totalVal, leads: stageLeads };
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-white flex items-center space-x-2">
              <Kanban className="w-6 h-6 text-cyan-400" />
              <span>Funil de Vendas & Carteira de Leads</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Gerencie seus prospects, acompanhe o envio de propostas e dispare mensagens diretas via WhatsApp.
            </p>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
            <button
              onClick={onSwitchToScraper}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Buscar Mais Leads com Scraper</span>
            </button>

            <button
              onClick={() => exportToCSV(portfolioLeads, 'carteira_de_leads.csv')}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-all border border-slate-700"
              title="Exportar Carteira em CSV"
            >
              <Download className="w-4 h-4 text-slate-400" />
              <span className="hidden sm:inline">Exportar CSV</span>
            </button>
          </div>
        </div>

        {/* Filters bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-slate-800">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar por empresa, bairro..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none placeholder-slate-600"
            />
          </div>

          <div className="w-full sm:w-64">
            <select
              value={selectedNicheFilter}
              onChange={(e) => setSelectedNicheFilter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-semibold focus:border-cyan-500 focus:outline-none"
            >
              <option value="ALL">Todos os Nichos de Venda</option>
              {NICHES.map(n => (
                <option key={n.id} value={n.id}>{n.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Empty State Banner if no leads in portfolio */}
      {portfolioLeads.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
          <div className="p-4 bg-slate-800 rounded-full w-16 h-16 mx-auto flex items-center justify-center text-cyan-400">
            <Kanban className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">Sua carteira de leads está vazia no momento</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            Utilize o Buscador & Web Scraper no menu superior para raspar comercios do seu nicho de venda por raio de distância e adicioná-los ao seu funil.
          </p>
          <button
            onClick={onSwitchToScraper}
            className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm shadow-xl shadow-cyan-500/25 transition-all inline-flex items-center space-x-2"
          >
            <Search className="w-4 h-4" />
            <span>Ir para o Web Scraper</span>
          </button>
        </div>
      ) : (
        /* Kanban Board Columns Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => {
            const { count, totalVal, leads } = getStageMetrics(stage.id);

            return (
              <div
                key={stage.id}
                className={`flex flex-col rounded-2xl border ${stage.color} p-3 space-y-3 min-h-[500px] bg-slate-950/60 shadow-xl`}
              >
                {/* Column Header */}
                <div className="space-y-1 pb-2 border-b border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-slate-100 flex items-center space-x-1.5 truncate">
                      <span>{stage.icon}</span>
                      <span>{stage.title}</span>
                    </span>
                    <span className="bg-slate-800 text-cyan-400 font-bold text-[10px] px-2 py-0.5 rounded-full border border-slate-700">
                      {count}
                    </span>
                  </div>

                  <div className="text-[11px] font-mono text-emerald-400 font-bold">
                    {formatCurrency(totalVal)}
                  </div>
                </div>

                {/* Column Cards */}
                <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
                  {leads.length === 0 ? (
                    <div className="h-32 border-2 border-dashed border-slate-800/80 rounded-xl flex items-center justify-center text-[11px] text-slate-600 text-center p-2 font-medium">
                      Nenhum lead nesta etapa
                    </div>
                  ) : (
                    leads.map(lead => (
                      <LeadCard
                        key={lead.id}
                        lead={lead}
                        onOpenModal={(l) => setActiveModalLead(l)}
                        onMoveStage={handleMoveStage}
                        onDeleteLead={onDeleteLead}
                        stages={STAGES}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lead Detail Modal */}
      {activeModalLead && (
        <LeadModal
          lead={activeModalLead}
          onClose={() => setActiveModalLead(null)}
          onUpdateLead={(id, updates) => {
            onUpdateLead(id, updates);
            setActiveModalLead({ ...activeModalLead, ...updates });
          }}
          stages={STAGES}
        />
      )}
    </div>
  );
}
