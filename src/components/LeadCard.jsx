import React from 'react';
import { 
  MessageSquare, Phone, MapPin, DollarSign, Calendar, 
  ChevronRight, ChevronLeft, MoreVertical, Edit3, Trash2, CheckCircle, FileText
} from 'lucide-react';
import { formatCurrency, getWhatsAppUrl } from '../utils/formatters';

export default function LeadCard({ lead, onOpenModal, onMoveStage, onDeleteLead, stages }) {
  const whatsappUrl = getWhatsAppUrl(lead.phoneRaw || lead.phone, lead.name, lead.niche);
  const currentStageIndex = stages.findIndex(s => s.id === lead.stage);

  const prevStage = currentStageIndex > 0 ? stages[currentStageIndex - 1] : null;
  const nextStage = currentStageIndex < stages.length - 1 ? stages[currentStageIndex + 1] : null;

  return (
    <div className="bg-slate-900 border border-slate-800 hover:border-cyan-500/50 rounded-xl p-4 shadow-lg hover:shadow-cyan-500/10 transition-all duration-200 group space-y-3 relative">
      {/* Top Header: Business Name & Niche */}
      <div className="flex items-start justify-between">
        <div className="space-y-1 cursor-pointer" onClick={() => onOpenModal(lead)}>
          <h4 className="font-bold text-slate-100 text-sm group-hover:text-cyan-400 transition-colors line-clamp-1">
            {lead.name}
          </h4>
          <div className="flex items-center space-x-2">
            <span className="bg-slate-800 text-cyan-300 text-[10px] font-semibold px-2 py-0.5 rounded border border-slate-700">
              {lead.niche}
            </span>
          </div>
        </div>

        {/* Delete / Options button */}
        <button
          onClick={() => onDeleteLead(lead.id)}
          className="text-slate-600 hover:text-rose-400 p-1 rounded transition-colors"
          title="Remover da Carteira"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Location & Contact Person */}
      <div className="text-xs text-slate-400 space-y-1">
        <div className="flex items-center space-x-1.5 text-slate-300">
          <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="truncate">{lead.neighborhood}, {lead.city}</span>
        </div>
        <div className="flex items-center space-x-1.5 text-slate-400">
          <span className="text-slate-500 font-semibold">Contato:</span>
          <span className="text-slate-200">{lead.contactPerson}</span>
        </div>
      </div>

      {/* Value & Notes Count */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
        <div>
          <span className="text-[10px] text-slate-500 font-semibold block uppercase">Valor Estimado</span>
          <span className="font-extrabold text-sm text-emerald-400 font-mono">
            {formatCurrency(lead.dealValue)}
          </span>
        </div>

        {lead.notes && lead.notes.length > 0 && (
          <div className="flex items-center space-x-1 text-xs text-slate-400 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
            <FileText className="w-3 h-3 text-cyan-400" />
            <span>{lead.notes.length} nota{lead.notes.length > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {/* Direct Contact Actions (WhatsApp & Phone) */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        {lead.hasWhatsApp ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs py-1.5 px-2 rounded-lg transition-all shadow-md shadow-emerald-600/20"
            title="Iniciar Conversa no WhatsApp"
          >
            <MessageSquare className="w-3.5 h-3.5 fill-slate-950" />
            <span>WhatsApp</span>
          </a>
        ) : (
          <a
            href={`tel:${lead.phoneRaw || lead.phone}`}
            className="flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-1.5 px-2 rounded-lg transition-all"
            title="Ligar para o número"
          >
            <Phone className="w-3.5 h-3.5 text-cyan-400" />
            <span>Ligar</span>
          </a>
        )}

        <button
          onClick={() => onOpenModal(lead)}
          className="flex items-center justify-center space-x-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-1.5 px-2 rounded-lg transition-all border border-slate-700"
        >
          <Edit3 className="w-3.5 h-3.5 text-slate-400" />
          <span>Detalhes</span>
        </button>
      </div>

      {/* Stage Navigation Arrows */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs">
        {prevStage ? (
          <button
            onClick={() => onMoveStage(lead.id, prevStage.id)}
            className="flex items-center space-x-1 text-slate-400 hover:text-cyan-400 text-[11px] font-semibold transition-colors"
            title={`Mover para: ${prevStage.title}`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="truncate max-w-[80px]">{prevStage.title.split('/')[0]}</span>
          </button>
        ) : <div />}

        {nextStage ? (
          <button
            onClick={() => onMoveStage(lead.id, nextStage.id)}
            className="flex items-center space-x-1 text-slate-400 hover:text-cyan-400 text-[11px] font-semibold transition-colors ml-auto"
            title={`Avançar para: ${nextStage.title}`}
          >
            <span className="truncate max-w-[80px]">{nextStage.title.split('/')[0]}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        ) : <div />}
      </div>
    </div>
  );
}
