import React, { useState } from 'react';
import { 
  X, MessageSquare, Phone, MapPin, Building2, Calendar, 
  DollarSign, FileText, Plus, Star, CheckCircle, Tag, Clock, ExternalLink
} from 'lucide-react';
import { formatCurrency, formatPhone, getWhatsAppUrl, formatCNPJ, formatDate } from '../utils/formatters';

export default function LeadModal({ lead, onClose, onUpdateLead, stages }) {
  if (!lead) return null;

  const [dealValue, setDealValue] = useState(lead.dealValue || 0);
  const [stage, setStage] = useState(lead.stage || 'Prospecção');
  const [newNoteText, setNewNoteText] = useState('');
  const [notes, setNotes] = useState(lead.notes || []);

  const whatsappUrl = getWhatsAppUrl(lead.phoneRaw || lead.phone, lead.name, lead.niche);

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    const newNote = {
      id: `note-${Date.now()}`,
      text: newNoteText.trim(),
      createdAt: new Date().toISOString()
    };

    const updatedNotes = [newNote, ...notes];
    setNotes(updatedNotes);
    setNewNoteText('');

    onUpdateLead(lead.id, {
      notes: updatedNotes,
      dealValue: Number(dealValue),
      stage
    });
  };

  const handleStageChange = (newStage) => {
    setStage(newStage);
    onUpdateLead(lead.id, { stage: newStage });
  };

  const handleValueSave = () => {
    onUpdateLead(lead.id, { dealValue: Number(dealValue), stage });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-cyan-500/20 text-cyan-400 rounded-xl">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white line-clamp-1">{lead.name}</h3>
              <p className="text-xs text-cyan-400 font-semibold">{lead.niche}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Scrollable */}
        <div className="p-6 space-y-6 overflow-y-auto">
          
          {/* Main Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Pessoa de Contato</span>
              <p className="text-sm font-bold text-slate-200">{lead.contactPerson || 'Não informado'}</p>
            </div>

            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Telefone / WhatsApp</span>
              <div className="flex items-center space-x-2 mt-0.5">
                <p className="text-sm font-bold font-mono text-slate-200">{formatPhone(lead.phone)}</p>
                {lead.hasWhatsApp && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded text-[10px] font-bold hover:bg-emerald-900"
                  >
                    <MessageSquare className="w-3 h-3 fill-emerald-400" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>

            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">Endereço Completo</span>
              <p className="text-xs text-slate-300 font-medium">{lead.address}, {lead.neighborhood} - {lead.city}/{lead.state}</p>
            </div>

            <div>
              <span className="text-[10px] text-slate-500 font-semibold block uppercase">CNPJ & Avaliação</span>
              <p className="text-xs text-slate-300 font-mono">
                {formatCNPJ(lead.cnpj)} | ⭐ {lead.rating} ({lead.reviewsCount} avaliações)
              </p>
            </div>
          </div>

          {/* Funnel Stage & Deal Value Editor */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Estágio do Funil de Vendas</label>
              <select
                value={stage}
                onChange={(e) => handleStageChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm font-semibold text-cyan-300 focus:border-cyan-500 focus:outline-none"
              >
                {stages.map(s => (
                  <option key={s.id} value={s.id}>{s.icon} {s.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Valor Estimado da Negociação (R$)</label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  value={dealValue}
                  onChange={(e) => setDealValue(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm font-bold text-emerald-400 focus:border-cyan-500 focus:outline-none font-mono"
                  placeholder="Ex: 5000"
                />
                <button
                  type="button"
                  onClick={handleValueSave}
                  className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow transition-all shrink-0"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>

          {/* Quick WhatsApp Call to Action */}
          <div className="bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-800/40 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-emerald-500 text-slate-950 rounded-xl font-bold">
                <MessageSquare className="w-5 h-5 fill-slate-950" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Disparar Apresentação no WhatsApp</h4>
                <p className="text-xs text-slate-400">Abre conversa direta com mensagem customizada para este nicho.</p>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-emerald-500/20 text-center transition-all"
            >
              Abrir WhatsApp Web / App
            </a>
          </div>

          {/* Notes & Activity History */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Anotações & Histórico de Interações ({notes.length})</span>
            </h4>

            {/* New Note Form */}
            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Escreva detalhes da reunião, resposta do WhatsApp, prazo de pagamento, etc..."
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none placeholder-slate-600"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newNoteText.trim()}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-bold text-xs rounded-xl shadow transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Anotação</span>
                </button>
              </div>
            </form>

            {/* Existing Notes List */}
            <div className="space-y-2 pt-2">
              {notes.length === 0 ? (
                <p className="text-xs text-slate-500 italic">Nenhuma anotação registrada ainda.</p>
              ) : (
                notes.map((note) => (
                  <div key={note.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span className="font-mono">{formatDate(note.createdAt)}</span>
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-wrap">{note.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-950 px-6 py-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
