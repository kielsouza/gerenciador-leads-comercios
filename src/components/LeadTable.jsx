import React, { useState } from 'react';
import { 
  Phone, MessageSquare, MapPin, Star, Plus, Check, 
  Download, Search, Shield, Building2, CheckCircle2, UserCheck
} from 'lucide-react';
import { formatCurrency, formatPhone, getWhatsAppUrl, formatCNPJ } from '../utils/formatters';
import { exportToCSV, exportToJSON } from '../utils/exportUtils';

export default function LeadTable({ leads, onAddToPortfolio, portfolioLeads = [] }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Check which lead IDs are already in the user's portfolio
  const portfolioIdsSet = new Set(portfolioLeads.map(l => l.id));

  const filteredLeads = leads.filter(l => {
    const term = searchTerm.toLowerCase();
    return (
      l.name.toLowerCase().includes(term) ||
      l.neighborhood.toLowerCase().includes(term) ||
      l.contactPerson.toLowerCase().includes(term) ||
      l.phone.includes(term)
    );
  });

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const nonPortfolioIds = filteredLeads.filter(l => !portfolioIdsSet.has(l.id)).map(l => l.id);
      setSelectedIds(nonPortfolioIds);
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleAddSelected = () => {
    const leadsToAdd = leads.filter(l => selectedIds.includes(l.id));
    onAddToPortfolio(leadsToAdd);
    setSelectedIds([]);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl space-y-0">
      {/* Table Header Action Bar */}
      <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search inside results */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Filtrar nesta lista..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none placeholder-slate-600"
          />
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
          {/* Add Selected to Portfolio */}
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleAddSelected}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all animate-bounce"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar {selectedIds.length} Leads à Carteira</span>
            </button>
          )}

          {/* Export CSV */}
          <button
            type="button"
            onClick={() => exportToCSV(filteredLeads)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-all border border-slate-700"
            title="Exportar CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>

          {/* Export JSON */}
          <button
            type="button"
            onClick={() => exportToJSON(filteredLeads)}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-all border border-slate-700"
            title="Exportar JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Table Body */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950 text-slate-400 text-[11px] font-bold uppercase tracking-wider border-b border-slate-800">
              <th className="py-3 px-4 w-10 text-center">
                <input
                  type="checkbox"
                  onChange={handleSelectAll}
                  checked={selectedIds.length > 0 && selectedIds.length === filteredLeads.filter(l => !portfolioIdsSet.has(l.id)).length}
                  className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                />
              </th>
              <th className="py-3 px-4">Estabelecimento / Nicho</th>
              <th className="py-3 px-4">Distância / Local</th>
              <th className="py-3 px-4">Telefone & WhatsApp</th>
              <th className="py-3 px-4">Contato / CNPJ</th>
              <th className="py-3 px-4 text-right">Potencial (R$)</th>
              <th className="py-3 px-4 text-center">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500 font-medium">
                  Nenhum lead encontrado com os filtros atuais.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const isInPortfolio = portfolioIdsSet.has(lead.id);
                const isSelected = selectedIds.includes(lead.id);
                const whatsappUrl = getWhatsAppUrl(lead.phoneRaw || lead.phone, lead.name, lead.niche);

                return (
                  <tr
                    key={lead.id}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      isInPortfolio ? 'bg-cyan-950/20 opacity-90' : isSelected ? 'bg-cyan-950/40' : ''
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="py-3.5 px-4 text-center">
                      {!isInPortfolio && (
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(lead.id)}
                          className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                        />
                      )}
                    </td>

                    {/* Establishment & Niche */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-100 text-sm">{lead.name}</div>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="bg-slate-800 text-cyan-400 font-semibold px-2 py-0.5 rounded text-[10px] border border-slate-700">
                          {lead.niche}
                        </span>
                        <div className="flex items-center text-amber-400 text-[11px] font-semibold">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400 mr-0.5" />
                          <span>{lead.rating}</span>
                          <span className="text-slate-500 font-normal ml-1">({lead.reviewsCount})</span>
                        </div>
                      </div>
                    </td>

                    {/* Location & Distance */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-1.5 text-slate-200 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span>{lead.neighborhood}, {lead.city}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                        Raio: <span className="text-cyan-300 font-bold">{lead.distanceKm} km</span> da busca
                      </div>
                    </td>

                    {/* Phone & WhatsApp */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2 font-mono font-semibold text-slate-200">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{lead.phone}</span>
                      </div>
                      {lead.hasWhatsApp ? (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 mt-1 px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/50 hover:bg-emerald-900 transition-colors text-[10px] font-bold"
                        >
                          <MessageSquare className="w-3 h-3 fill-emerald-400" />
                          <span>WhatsApp Verificado</span>
                        </a>
                      ) : (
                        <span className="inline-block mt-1 text-[10px] text-slate-500">Telefone Fixo</span>
                      )}
                    </td>

                    {/* Contact & CNPJ */}
                    <td className="py-3.5 px-4">
                      <div className="text-slate-200 font-medium">{lead.contactPerson}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        CNPJ: {formatCNPJ(lead.cnpj)}
                      </div>
                    </td>

                    {/* Potential Deal Value */}
                    <td className="py-3.5 px-4 text-right">
                      <span className="font-bold text-emerald-400 text-sm font-mono">
                        {formatCurrency(lead.dealValue)}
                      </span>
                    </td>

                    {/* Action button */}
                    <td className="py-3.5 px-4 text-center">
                      {isInPortfolio ? (
                        <span className="inline-flex items-center space-x-1 text-cyan-400 bg-cyan-950/80 px-2.5 py-1 rounded-lg border border-cyan-800/60 text-[11px] font-semibold">
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Na Carteira</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddToPortfolio([lead])}
                          className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 transition-all active:scale-95"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adicionar</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
