import React, { useState } from 'react';
import { 
  Search, MapPin, Radio, Terminal, Filter, CheckCircle2, 
  Sparkles, RefreshCw, Layers, ShieldCheck, Cigarette, Wheat, CupSoda,
  Wine, IceCream, UtensilsCrossed, ShoppingCart, Utensils, Beef, Pill, Hammer, Fuel, ChevronDown
} from 'lucide-react';
import { NICHES } from '../data/niches';
import { BRAZIL_STATES, CITIES_BY_UF, NEIGHBORHOODS_BY_CITY, RADIUS_OPTIONS } from '../data/locations';
import { scrapeLeads } from '../services/scraperService';
import LeadTable from './LeadTable';

const ICON_MAP = {
  Cigarette, Wheat, CupSoda, Wine, IceCream, UtensilsCrossed,
  ShoppingCart, Utensils, Beef, Pill, Hammer, Fuel
};

export default function ScraperView({ onAddToPortfolio, portfolioLeads }) {
  const [selectedNicheId, setSelectedNicheId] = useState(NICHES[0].id);
  const [state, setState] = useState('SP');
  const [city, setCity] = useState('São Paulo');
  const [neighborhood, setNeighborhood] = useState('Moema');
  const [radiusKm, setRadiusKm] = useState(5);
  const [hasWhatsAppOnly, setHasWhatsAppOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);

  const [isScraping, setIsScraping] = useState(false);
  const [logs, setLogs] = useState([]);
  const [scrapedResults, setScrapedResults] = useState(null);
  const [showTerminal, setShowTerminal] = useState(true);

  // Available cities based on selected UF
  const availableCities = CITIES_BY_UF[state] || ['Outra Cidade'];
  const availableNeighborhoods = NEIGHBORHOODS_BY_CITY[city] || ['Centro', 'Bairro Nobre', 'Zona Comercial'];

  const handleStartScrape = async () => {
    setIsScraping(true);
    setLogs([]);
    setScrapedResults(null);

    const newLogs = [];
    const handleLog = (logMsg) => {
      newLogs.push({ text: logMsg, time: new Date().toLocaleTimeString('pt-BR') });
      setLogs([...newLogs]);
    };

    try {
      const results = await scrapeLeads({
        nicheId: selectedNicheId,
        country: 'Brasil',
        state,
        city,
        neighborhood,
        radiusKm,
        hasWhatsAppOnly,
        minRating,
        onProgressLog: handleLog
      });

      setScrapedResults(results);
    } catch (error) {
      handleLog(`[ERRO] Falha na execução da raspagem: ${error.message}`);
    } finally {
      setIsScraping(false);
    }
  };

  const currentNiche = NICHES.find(n => n.id === selectedNicheId);

  return (
    <div className="space-y-8 pb-12">
      {/* Banner Intro */}
      <div className="relative bg-gradient-to-r from-cyan-950/80 via-slate-900 to-blue-950/70 border border-cyan-800/30 rounded-2xl p-6 sm:p-8 overflow-hidden shadow-2xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 bg-cyan-900/40 text-cyan-300 text-xs font-semibold px-3 py-1 rounded-full border border-cyan-700/50 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Inteligência Geográfica & Prospecção B2B</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Extraia Contatos Comerciais e Leads por Nicho e Raio de Busca
          </h1>
          <p className="mt-2 text-slate-300 text-sm sm:text-base leading-relaxed">
            Selecione o nicho de venda (cigarros, insumos, bebidas, sorvetes, etc.), defina o raio geográfico em quilômetros e execute a raspagem de dados reais de telefones, WhatsApp, CNPJ e endereço para abastecer seu funil.
          </p>
        </div>
      </div>

      {/* Main Search Configuration Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        
        {/* Step 1: Nicho de Venda */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
              <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-bold">1</span>
              <span>Selecione o Nicho de Venda / Tipo de Comércio</span>
            </label>
            <span className="text-xs text-slate-400 font-medium">12 opções configuradas</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {NICHES.map((niche) => {
              const IconComp = ICON_MAP[niche.icon] || ShoppingCart;
              const isSelected = selectedNicheId === niche.id;
              return (
                <button
                  key={niche.id}
                  type="button"
                  onClick={() => setSelectedNicheId(niche.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between group ${
                    isSelected
                      ? 'bg-gradient-to-br from-cyan-950 to-slate-900 border-cyan-500 text-white shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400 group-hover:text-cyan-400'}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                  </div>
                  <div>
                    <h3 className="font-semibold text-xs sm:text-sm line-clamp-1">{niche.name}</h3>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-snug">{niche.description}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <hr className="border-slate-800" />

        {/* Step 2: Filtros Geográficos & Raio em KM */}
        <div>
          <label className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2 mb-4">
            <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-bold">2</span>
            <span>Localização Geográfica & Raio em KM</span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* País */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">País</label>
              <div className="relative">
                <input
                  type="text"
                  value="Brasil 🇧🇷"
                  disabled
                  className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-300 font-medium cursor-not-allowed"
                />
              </div>
            </div>

            {/* Estado UF */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Estado (UF)</label>
              <select
                value={state}
                onChange={(e) => {
                  const newUf = e.target.value;
                  setState(newUf);
                  const cities = CITIES_BY_UF[newUf] || [];
                  if (cities.length > 0) setCity(cities[0]);
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 font-medium focus:border-cyan-500 focus:outline-none"
              >
                {BRAZIL_STATES.map(s => (
                  <option key={s.uf} value={s.uf}>{s.name} ({s.uf})</option>
                ))}
              </select>
            </div>

            {/* Cidade */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Cidade</label>
              <select
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  const neighs = NEIGHBORHOODS_BY_CITY[e.target.value] || [];
                  if (neighs.length > 0) setNeighborhood(neighs[0]);
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 font-medium focus:border-cyan-500 focus:outline-none"
              >
                {availableCities.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Bairro */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Bairro / Região</label>
              <div className="relative">
                <input
                  type="text"
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Ex: Moema, Centro..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 font-medium focus:border-cyan-500 focus:outline-none placeholder-slate-600"
                />
              </div>
            </div>

            {/* Raio KM */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center justify-between">
                <span>Raio de Pesquisa</span>
                <span className="text-cyan-400 font-bold">{radiusKm} KM</span>
              </label>
              <select
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="w-full bg-slate-950 border border-cyan-800/60 text-cyan-300 rounded-xl px-3 py-2.5 text-sm font-semibold focus:border-cyan-500 focus:outline-none"
              >
                {RADIUS_OPTIONS.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Step 3: Filtros Adicionais & Disparo */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2 gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hasWhatsAppOnly}
                onChange={(e) => setHasWhatsAppOnly(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-cyan-500 focus:ring-cyan-500"
              />
              <span>Apenas estabelecimentos com WhatsApp</span>
            </label>

            <div className="flex items-center space-x-2 text-xs text-slate-300">
              <span>Nota Mínima:</span>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-200 focus:outline-none"
              >
                <option value={0}>Todas as notas</option>
                <option value={4.0}>⭐ 4.0+</option>
                <option value={4.5}>⭐ 4.5+</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartScrape}
            disabled={isScraping}
            className={`flex items-center justify-center space-x-3 px-6 py-3.5 rounded-xl font-bold text-sm shadow-xl transition-all ${
              isScraping
                ? 'bg-slate-800 text-slate-400 cursor-wait'
                : 'bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyan-500/25 hover:shadow-cyan-500/40 active:scale-95'
            }`}
          >
            {isScraping ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin text-cyan-400" />
                <span>Raspando Comercios na Região...</span>
              </>
            ) : (
              <>
                <Radio className="w-5 h-5 animate-pulse text-slate-950" />
                <span>BUSCAR E RASPAR LEADS AGORA</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Terminal de Logs ao Vivo */}
      {logs.length > 0 && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="bg-slate-900/90 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono font-bold text-slate-200">Terminal de Web Scraping em Tempo Real</span>
            </div>
            <button
              onClick={() => setShowTerminal(!showTerminal)}
              className="text-xs text-slate-400 hover:text-slate-200 font-mono"
            >
              {showTerminal ? '[Ocultar Terminal]' : '[Expandir Terminal]'}
            </button>
          </div>

          {showTerminal && (
            <div className="p-4 font-mono text-xs space-y-1.5 max-h-48 overflow-y-auto bg-slate-950/90 text-cyan-400/90 leading-relaxed">
              {logs.map((log, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <span className="text-slate-600 select-none">[{log.time}]</span>
                  <span className={log.text.includes('ERRO') ? 'text-rose-400 font-bold' : log.text.includes('🎉') ? 'text-emerald-400 font-bold' : ''}>
                    {log.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Scraped Results Table */}
      {scrapedResults && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <span>Leads Encontrados no Raio de {radiusKm} KM</span>
              <span className="text-xs bg-cyan-950 text-cyan-400 px-2.5 py-0.5 rounded-full border border-cyan-800 font-semibold">
                {scrapedResults.length} empresas
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Nicho: <span className="text-slate-200 font-medium">{currentNiche?.name}</span>
            </p>
          </div>

          <LeadTable
            leads={scrapedResults}
            onAddToPortfolio={onAddToPortfolio}
            portfolioLeads={portfolioLeads}
          />
        </div>
      )}
    </div>
  );
}
