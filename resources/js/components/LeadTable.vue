<template>
  <div class="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-2xl space-y-0">
    <!-- Table Header Action Bar -->
    <div class="p-4 bg-white/90 border-b border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div class="relative w-full sm:w-72">
        <Search class="w-4 h-4 text-gray-500 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Filtrar nesta lista..."
          v-model="searchTerm"
          class="w-full bg-gray-100 border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-lg text-gray-800 focus:border-blue-600 focus:outline-none placeholder-gray-400"
        />
      </div>

      <div class="flex items-center space-x-3 w-full sm:w-auto justify-end">
        <button
          v-if="selectedIds.length > 0"
          type="button"
          @click="addSelected"
          class="flex items-center space-x-2 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold text-lg shadow-lg shadow-emerald-500/20 transition-all animate-bounce"
        >
          <Plus class="w-4 h-4" />
          <span>Adicionar {{ selectedIds.length }} Leads à Carteira</span>
        </button>

        <button
          type="button"
          @click="exportToCSV(filteredLeads)"
          class="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gray-50 hover:bg-white text-gray-800 font-semibold text-lg border border-gray-300"
        >
          <Download class="w-3.5 h-3.5" />
          <span>CSV</span>
        </button>
      </div>
    </div>

    <!-- Table Body -->
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-gray-100 text-gray-600 text-[11px] font-bold uppercase tracking-wider border-b border-gray-200">
            <th class="py-3 px-4 w-10 text-center">
              <input type="checkbox" @change="toggleSelectAll" class="w-4 h-4 rounded bg-gray-100 border-gray-300 text-blue-600 focus:ring-blue-600 cursor-pointer" />
            </th>
            <th class="py-3 px-4">Estabelecimento / Nicho</th>
            <th class="py-3 px-4">Distância / Local</th>
            <th class="py-3 px-4">Telefone & WhatsApp</th>
            <th class="py-3 px-4">Contato / CNPJ</th>
            <th class="py-3 px-4 text-right">Potencial (R$)</th>
            <th class="py-3 px-4 text-center">Ação</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 text-lg">
          <tr v-if="filteredLeads.length === 0">
            <td colSpan="7" class="py-8 text-center text-gray-500 font-medium">Nenhum lead encontrado com o filtro informado.</td>
          </tr>
          <tr
            v-for="lead in filteredLeads"
            :key="lead.id"
            :class="[
              'hover:bg-gray-50/40 transition-colors',
              isInPortfolio(lead.id) ? 'bg-blue-50 opacity-90' : isSelected(lead.id) ? 'bg-blue-50' : ''
            ]"
          >
            <td class="py-3.5 px-4 text-center">
              <input
                v-if="!isInPortfolio(lead.id)"
                type="checkbox"
                :checked="isSelected(lead.id)"
                @change="toggleSelect(lead.id)"
                class="w-4 h-4 rounded bg-gray-100 border-gray-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
              />
            </td>

            <td class="py-3.5 px-4">
              <div class="font-bold text-gray-900 text-lg">{{ lead.name }}</div>
              <div class="flex items-center space-x-2 mt-1">
                <span class="bg-gray-50 text-blue-700 font-semibold px-2 py-0.5 rounded text-[10px] border border-gray-300">
                  {{ lead.niche }}
                </span>
                <div class="flex items-center text-amber-400 text-[11px] font-semibold">
                  <Star class="w-3 h-3 fill-amber-400 text-amber-400 mr-0.5" />
                  <span>{{ lead.rating }}</span>
                  <span class="text-gray-500 font-normal ml-1">({{ lead.reviews_count || lead.reviewsCount }})</span>
                </div>
              </div>
            </td>

            <td class="py-3.5 px-4">
              <div class="flex items-center space-x-1.5 text-gray-800 font-medium">
                <MapPin class="w-3.5 h-3.5 text-blue-700 shrink-0" />
                <span>{{ lead.neighborhood }}, {{ lead.city }}</span>
              </div>
              <div class="text-[11px] text-gray-600 mt-0.5 font-mono">
                Raio: <span class="text-blue-600 font-bold">{{ lead.distance_km || lead.distanceKm }} km</span>
              </div>
            </td>

            <td class="py-3.5 px-4">
              <div class="flex items-center space-x-2 font-mono font-semibold text-gray-800">
                <Phone class="w-3.5 h-3.5 text-gray-600" />
                <span>{{ formatPhone(lead.phone) }}</span>
              </div>
              <a
                v-if="lead.has_whatsapp || lead.hasWhatsApp"
                :href="getWhatsAppUrl(lead.phone_raw || lead.phoneRaw || lead.phone, lead.name, lead.niche)"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center space-x-1 mt-1 px-2 py-0.5 rounded bg-emerald-950 text-green-700 border border-emerald-800/50 hover:bg-emerald-900 transition-colors text-[10px] font-bold"
              >
                <MessageSquare class="w-3 h-3 fill-emerald-400" />
                <span>WhatsApp Verificado</span>
              </a>
              <span v-else class="inline-block mt-1 text-[10px] text-gray-500">Telefone Fixo</span>
            </td>

            <td class="py-3.5 px-4">
              <div class="text-gray-800 font-medium">{{ lead.contact_person || lead.contactPerson }}</div>
              <div class="text-[10px] text-gray-600 font-mono mt-0.5">CNPJ: {{ formatCNPJ(lead.cnpj) }}</div>
            </td>

            <td class="py-3.5 px-4 text-right font-mono font-bold text-green-700 text-lg">
              {{ formatCurrency(lead.deal_value || lead.dealValue) }}
            </td>

            <td class="py-3.5 px-4 text-center">
              <span v-if="isInPortfolio(lead.id)" class="inline-flex items-center space-x-1 text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 text-[11px] font-semibold">
                <UserCheck class="w-3.5 h-3.5" />
                <span>Na Carteira</span>
              </span>
              <button
                v-else
                type="button"
                @click="$emit('add-to-portfolio', [lead])"
                class="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-md shadow-blue-600/20 active:scale-95"
              >
                <Plus class="w-3.5 h-3.5" />
                <span>Adicionar</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { Search, Plus, Download, Star, MapPin, Phone, MessageSquare, UserCheck } from 'lucide-vue-next';
import { formatCurrency, formatPhone, getWhatsAppUrl, formatCNPJ } from '../utils/formatters';
import { exportToCSV } from '../utils/exportUtils';

const props = defineProps({
  leads: Array,
  portfolioLeads: Array
});

const emit = defineEmits(['add-to-portfolio']);

const searchTerm = ref('');
const selectedIds = ref([]);

const portfolioIdsSet = computed(() => new Set((props.portfolioLeads || []).map(l => l.id)));

const filteredLeads = computed(() => {
  const term = searchTerm.value.toLowerCase();
  return (props.leads || []).filter(l => (
    l.name.toLowerCase().includes(term) ||
    l.neighborhood.toLowerCase().includes(term) ||
    (l.contact_person || l.contactPerson || '').toLowerCase().includes(term)
  ));
});

const isInPortfolio = (id) => portfolioIdsSet.value.has(id);
const isSelected = (id) => selectedIds.value.includes(id);

const toggleSelect = (id) => {
  if (isSelected(id)) {
    selectedIds.value = selectedIds.value.filter(i => i !== id);
  } else {
    selectedIds.value.push(id);
  }
};

const toggleSelectAll = (e) => {
  if (e.target.checked) {
    selectedIds.value = filteredLeads.value.filter(l => !isInPortfolio(l.id)).map(l => l.id);
  } else {
    selectedIds.value = [];
  }
};

const addSelected = () => {
  const leadsToAdd = props.leads.filter(l => selectedIds.value.includes(l.id));
  emit('add-to-portfolio', leadsToAdd);
  selectedIds.value = [];
};
</script>
