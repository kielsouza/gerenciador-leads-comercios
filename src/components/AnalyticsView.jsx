import React from 'react';
import { 
  BarChart3, PieChart, TrendingUp, Award, DollarSign, 
  Users, Target, Layers, MapPin, CheckCircle2, ShieldCheck
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { NICHES } from '../data/niches';
import { STAGES } from './KanbanBoard';

export default function AnalyticsView({ portfolioLeads = [] }) {
  const totalLeads = portfolioLeads.length;

  // Pipeline metrics
  const totalPipelineVal = portfolioLeads.reduce((acc, curr) => acc + (curr.dealValue || 0), 0);
  const wonLeads = portfolioLeads.filter(l => l.stage === 'Fechado');
  const wonValue = wonLeads.reduce((acc, curr) => acc + (curr.dealValue || 0), 0);
  const conversionRate = totalLeads > 0 ? ((wonLeads.length / totalLeads) * 100).toFixed(1) : 0;
  const avgDealValue = totalLeads > 0 ? Math.round(totalPipelineVal / totalLeads) : 0;

  // Leads by Stage
  const stageStats = STAGES.map(stage => {
    const stageLeads = portfolioLeads.filter(l => l.stage === stage.id);
    const value = stageLeads.reduce((acc, curr) => acc + (curr.dealValue || 0), 0);
    const percent = totalLeads > 0 ? Math.round((stageLeads.length / totalLeads) * 100) : 0;
    return { ...stage, count: stageLeads.length, value, percent };
  });

  // Leads by Niche
  const nicheStats = NICHES.map(niche => {
    const nicheLeads = portfolioLeads.filter(l => l.nicheId === niche.id || l.niche === niche.name);
    const value = nicheLeads.reduce((acc, curr) => acc + (curr.dealValue || 0), 0);
    return { ...niche, count: nicheLeads.length, value };
  }).filter(n => n.count > 0).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-8 pb-12">
      {/* Intro Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h2 className="text-xl font-extrabold text-white flex items-center space-x-2">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          <span>Analytics & Indicadores de Vendas B2B</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Acompanhe o desempenho comercial por nicho de mercado, taxa de conversão do funil e distribuição financeira de propostas.
        </p>
      </div>

      {/* Top Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Leads */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Total na Carteira</span>
            <Users className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">{totalLeads}</div>
          <p className="text-[11px] text-slate-400">Leads ativos no pipeline</p>
        </div>

        {/* Total Pipeline Value */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Valor em Pipeline</span>
            <DollarSign className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 font-mono">{formatCurrency(totalPipelineVal)}</div>
          <p className="text-[11px] text-slate-400">Soma de todas as propostas</p>
        </div>

        {/* Won Sales Value */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Vendas Fechadas</span>
            <Award className="w-5 h-5 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400 font-mono">{formatCurrency(wonValue)}</div>
          <p className="text-[11px] text-slate-400">{wonLeads.length} contratos fechados</p>
        </div>

        {/* Conversion Rate */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Taxa de Conversão</span>
            <TrendingUp className="w-5 h-5 text-blue-400" />
          </div>
          <div className="text-3xl font-extrabold text-cyan-300 font-mono">{conversionRate}%</div>
          <p className="text-[11px] text-slate-400">Ticket Médio: {formatCurrency(avgDealValue)}</p>
        </div>
      </div>

      {/* Stage Breakdown & Niche Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Stage Funnel Visualizer */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Distribuição por Estágio do Funil</span>
          </h3>

          <div className="space-y-3 pt-2">
            {stageStats.map(s => (
              <div key={s.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200 flex items-center space-x-1.5">
                    <span>{s.icon}</span>
                    <span>{s.title}</span>
                  </span>
                  <span className="font-mono text-slate-400">
                    <strong className="text-slate-200">{s.count}</strong> leads ({s.percent}%) — {formatCurrency(s.value)}
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all duration-500"
                    style={{ width: `${s.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Nicho Performance */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
            <PieChart className="w-4 h-4 text-cyan-400" />
            <span>Desempenho por Nicho de Venda</span>
          </h3>

          {nicheStats.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-8 text-center">Nenhum dado por nicho disponível.</p>
          ) : (
            <div className="space-y-3 pt-2">
              {nicheStats.map((niche) => {
                const percent = Math.round((niche.count / totalLeads) * 100);
                return (
                  <div key={niche.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200 truncate max-w-[200px]">
                        {niche.name}
                      </span>
                      <span className="font-mono text-slate-400">
                        <strong className="text-cyan-300">{niche.count}</strong> leads ({formatCurrency(niche.value)})
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
