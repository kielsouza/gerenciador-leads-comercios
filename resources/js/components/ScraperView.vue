<template>
  <div class="space-y-8 pb-12">
    <!-- Intro Banner -->
    <div class="relative bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 overflow-hidden shadow-sm">
      <div class="absolute right-0 top-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl pointer-events-none" />
      <div class="relative z-10 max-w-3xl">
        <div class="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 text-lg font-semibold px-3 py-1 rounded-full border border-blue-200 mb-3">
          <Sparkles class="w-3.5 h-3.5" />
          <span>Motor PHP Laravel Scraper & Inteligência Geográfica</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          Extraia Contatos Comerciais e Leads por Nicho e Raio em KM
        </h1>
        <p class="mt-2 text-gray-600 text-lg sm:text-lg leading-relaxed">
          Selecione o nicho de comércio (cigarros, insumos, bebidas, sorvetes, etc.), defina o estado, cidade, bairro e raio geográfico para extrair telefones, WhatsApp, CNPJ e endereço direto no backend PHP Laravel.
        </p>
      </div>
    </div>

    <!-- Form Card -->
    <div class="bg-white/80 border border-gray-200 rounded-2xl p-6 shadow-xl space-y-6">
      <!-- Nicho Selection -->
      <div>
        <div class="flex items-center justify-between mb-3">
          <label class="text-lg font-bold text-gray-800 uppercase tracking-wider flex items-center space-x-2">
            <span class="w-6 h-6 rounded-full bg-blue-600/20 text-blue-700 flex items-center justify-center text-lg font-bold">1</span>
            <span>Selecione o Nicho de Venda / Tipo de Comércio</span>
          </label>
          <span class="text-lg text-gray-600 font-medium">12 opções disponíveis</span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <button
            v-for="niche in NICHES"
            :key="niche.id"
            type="button"
            @click="selectedNicheId = niche.id"
            :class="[
              'cursor-pointer rounded-xl p-4 border transition-all duration-200 flex flex-col items-center justify-center space-y-3 text-center h-full',
              selectedNicheId === niche.id 
                ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm ring-1 ring-blue-500' 
                : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm text-gray-700 hover:text-blue-600'
            ]"
          >
            <div class="flex items-center justify-between w-full mb-2">
              <div :class="['p-2 rounded-lg', selectedNicheId === niche.id ? 'bg-blue-600 text-gray-900' : 'bg-gray-50 text-gray-600']">
                <component :is="getIcon(niche.icon)" class="w-5 h-5" />
              </div>
              <CheckCircle2 v-if="selectedNicheId === niche.id" class="w-4 h-4 text-blue-700" />
            </div>
            <div>
              <h3 class="font-semibold text-lg sm:text-lg line-clamp-1">{{ niche.name }}</h3>
              <p class="text-[11px] text-gray-600 mt-1 line-clamp-2 leading-snug">{{ niche.description }}</p>
            </div>
          </button>
        </div>
      </div>

      <hr class="border-gray-200" />

      <!-- Geo Filters -->
      <div>
        <label class="text-lg font-bold text-gray-800 uppercase tracking-wider flex items-center space-x-2 mb-4">
          <span class="w-6 h-6 rounded-full bg-blue-600/20 text-blue-700 flex items-center justify-center text-lg font-bold">2</span>
          <span>Localização Geográfica</span>
        </label>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label class="block text-lg font-semibold text-gray-600 mb-1">Estado (UF)</label>
            <select v-model="state" @change="onStateChange" class="w-full bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-lg text-gray-800 font-medium focus:border-blue-600 focus:outline-none" :disabled="states.length === 0">
              <option v-for="s in states" :key="s.sigla" :value="s.sigla">{{ s.nome }} ({{ s.sigla }})</option>
            </select>
          </div>

          <div>
            <label class="block text-lg font-semibold text-gray-600 mb-1">Cidade</label>
            <select v-model="city" class="w-full bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-lg text-gray-800 font-medium focus:border-blue-600 focus:outline-none" :disabled="cities.length === 0">
              <option v-for="c in cities" :key="c.id" :value="c.nome">{{ c.nome }}</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Action Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between pt-2 gap-4">
        <div class="flex flex-wrap items-center gap-4">
          <label class="flex items-center space-x-2 text-lg text-gray-700 cursor-pointer select-none">
            <input type="checkbox" v-model="hasWhatsAppOnly" class="w-4 h-4 rounded bg-gray-100 border-gray-300 text-blue-600 focus:ring-blue-600" />
            <span>Apenas com WhatsApp</span>
          </label>

          <div class="flex items-center space-x-2 text-lg text-gray-700">
            <span>Nota Mínima:</span>
            <select v-model.number="minRating" class="bg-gray-100 border border-gray-200 rounded-lg px-2 py-1 text-gray-800 focus:outline-none">
              <option :value="0">Todas as notas</option>
              <option :value="4.0">⭐ 4.0+</option>
              <option :value="4.5">⭐ 4.5+</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          @click="startScrape"
          :disabled="isScraping"
          :class="[
            'flex items-center justify-center space-x-3 px-6 py-3.5 rounded-xl font-bold text-lg shadow-xl transition-all',
            isScraping
              ? 'bg-gray-50 text-gray-600 cursor-wait'
              : 'bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-gray-900 shadow-blue-600/25 active:scale-95'
          ]"
        >
          <RefreshCw v-if="isScraping" class="w-5 h-5 animate-spin text-blue-700" />
          <Radio v-else class="w-5 h-5 animate-pulse text-gray-900" />
          <span>{{ isScraping ? 'RASPANDO VIA LARAVEL API...' : 'BUSCAR E RASPAR LEADS AGORA' }}</span>
        </button>
      </div>
    </div>

    <!-- Terminal Logs -->
    <div v-if="logs.length > 0" class="bg-gray-100 border border-gray-200 rounded-2xl overflow-hidden shadow-2xl">
      <div class="bg-white/90 px-4 py-2.5 border-b border-gray-200 flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <Terminal class="w-4 h-4 text-blue-700" />
          <span class="text-lg font-mono font-bold text-gray-800">Terminal de Scraping PHP Laravel (stdout)</span>
        </div>
        <button @click="showTerminal = !showTerminal" class="text-lg text-gray-600 hover:text-gray-800 font-mono">
          {{ showTerminal ? '[Ocultar Terminal]' : '[Expandir Terminal]' }}
        </button>
      </div>

      <div v-if="showTerminal" class="p-4 font-mono text-lg space-y-1.5 max-h-48 overflow-y-auto bg-gray-100/90 text-blue-700/90 leading-relaxed">
        <div v-for="(log, idx) in logs" :key="idx" class="flex items-start space-x-3">
          <span class="text-gray-400 select-none">[{{ log.time }}]</span>
          <span :class="{'text-green-700 font-bold': log.text.includes('🎉'), 'text-rose-400': log.text.includes('ERRO')}">
            {{ log.text }}
          </span>
        </div>
      </div>
    </div>

    <!-- Map Container -->
    <div v-show="scrapedResults" class="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
      <div class="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
        <h2 class="text-lg font-bold text-gray-900 flex items-center space-x-2">
          <span>Visualização no Mapa</span>
        </h2>
      </div>
      <div id="map" class="w-full h-[450px] z-10"></div>
    </div>

    <!-- Results Table -->
    <div v-if="scrapedResults" class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-bold text-gray-900 flex items-center space-x-2">
          <span>Leads Encontrados na Região</span>
          <span class="text-lg bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200 font-semibold">
            {{ scrapedResults.length }} empresas
          </span>
        </h2>
      </div>

      <LeadTable
        :leads="scrapedResults"
        :portfolio-leads="portfolioLeads"
        @add-to-portfolio="$emit('add-to-portfolio', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue';
import axios from 'axios';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { scrapeLeads } from '../../../src/services/scraperService';
import { 
  Sparkles, CheckCircle2, Radio, RefreshCw, Terminal, Cigarette, Wheat,
  CupSoda, Wine, IceCream, UtensilsCrossed, ShoppingCart, Utensils, Beef, Pill, Hammer, Fuel
} from 'lucide-vue-next';
import { NICHES } from '../data/niches';
import LeadTable from './LeadTable.vue';

// Fix for default Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

defineProps({
  portfolioLeads: Array
});

defineEmits(['add-to-portfolio']);

const iconMap = {
  Cigarette, Wheat, CupSoda, Wine, IceCream, UtensilsCrossed,
  ShoppingCart, Utensils, Beef, Pill, Hammer, Fuel
};

const getIcon = (name) => iconMap[name] || ShoppingCart;

const selectedNicheId = ref(NICHES[0].id);
const state = ref('');
const city = ref('');
const hasWhatsAppOnly = ref(false);
const minRating = ref(0);

const states = ref([]);
const cities = ref([]);

const isScraping = ref(false);
const logs = ref([]);
const scrapedResults = ref(null);
const showTerminal = ref(true);

let mapInstance = null;
let markersLayer = null;

const loadStates = async () => {
  try {
    const response = await axios.get('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome');
    states.value = response.data;
    if (states.value.length > 0) {
      state.value = states.value[0].sigla;
      await onStateChange();
    }
  } catch (error) {
    console.error("Erro ao carregar estados:", error);
  }
};

const onStateChange = async () => {
  try {
    const response = await axios.get(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${state.value}/municipios`);
    cities.value = response.data;
    if (cities.value.length > 0) {
      city.value = cities.value[0].nome;
    } else {
      city.value = '';
    }
  } catch (error) {
    console.error("Erro ao carregar cidades:", error);
  }
};

onMounted(() => {
  loadStates();
});

watch(scrapedResults, async (newResults) => {
  if (!newResults || newResults.length === 0) return;
  
  await nextTick();
  
  if (!mapInstance) {
    mapInstance = L.map('map').setView([-14.235, -51.925], 4);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapInstance);
  }

  if (markersLayer) {
    markersLayer.clearLayers();
  } else {
    markersLayer = L.layerGroup().addTo(mapInstance);
  }

  const bounds = L.latLngBounds();
  let hasValidMarkers = false;

  newResults.forEach(lead => {
    if (lead.lat && lead.lon) {
      const marker = L.marker([lead.lat, lead.lon]);
      marker.bindPopup(`<b>${lead.name}</b><br>${lead.address}<br>${lead.phone}`);
      markersLayer.addLayer(marker);
      bounds.extend([lead.lat, lead.lon]);
      hasValidMarkers = true;
    }
  });

  if (hasValidMarkers) {
    mapInstance.fitBounds(bounds, { padding: [50, 50] });
    setTimeout(() => { mapInstance.invalidateSize(); }, 200);
  }
});

const startScrape = async () => {
  isScraping.value = true;
  logs.value = [];
  scrapedResults.value = null;

  const currentNicheObj = NICHES.find(n => n.id === selectedNicheId.value);

  const addLog = (text) => {
    logs.value.push({ text, time: new Date().toLocaleTimeString('pt-BR') });
  };

  addLog('[1/4] 🚀 Iniciando simulação de scraper para API Local...');
  await new Promise(r => setTimeout(r, 400));

  addLog(`[2/4] 🗺️ Parâmetros: Nicho = ${currentNicheObj?.name}, Local = ${city.value}/${state.value}...`);
  await new Promise(r => setTimeout(r, 500));

  try {
    const leads = await scrapeLeads({
      nicheId: selectedNicheId.value,
      nicheName: currentNicheObj?.name,
      state: state.value,
      city: city.value,
      hasWhatsAppOnly: hasWhatsAppOnly.value,
      minRating: minRating.value
    });

    addLog(`[3/4] ⚡ Servidor processou os dados! ${leads.length} estabelecimentos processados.`);
    await new Promise(r => setTimeout(r, 300));
    addLog(`[4/4] 🎉 Processamento concluído! Exibindo lista.`);

    scrapedResults.value = leads || [];
  } catch (err) {
    addLog(`[ERRO] Erro na operação: ${err.message}`);
  } finally {
    isScraping.value = false;
  }
};
</script>
