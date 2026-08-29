<template>
  <div class="space-y-6 pb-12">
    <!-- Controls Header -->
    <div class="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-xl font-extrabold text-gray-900 flex items-center space-x-2">
            <Kanban class="w-6 h-6 text-blue-700" />
            <span>Funil de Vendas & Carteira Laravel</span>
          </h2>
          <p class="text-lg text-gray-600 mt-1">
            Gerencie seus prospects salvos no SQLite, acompanhe a evolução no funil e dispare mensagens pelo WhatsApp.
          </p>
        </div>

        <div class="flex items-center space-x-3 w-full sm:w-auto justify-end">
          <button
            @click="$emit('switch-to-scraper')"
            class="flex items-center space-x-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-lg shadow-blue-600/20 transition-all"
          >
            <Plus class="w-4 h-4" />
            <span>Buscar Mais Leads com Scraper</span>
          </button>

          <button
            @click="exportToCSV(portfolioLeads, 'carteira_laravel.csv')"
            class="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gray-50 hover:bg-white text-gray-800 font-semibold text-lg border border-gray-300"
          >
            <Download class="w-4 h-4 text-gray-600" />
            <span class="hidden sm:inline">Exportar CSV</span>
          </button>
        </div>
      </div>

      <div class="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-gray-200">
        <div class="relative w-full sm:w-72">
          <Search class="w-4 h-4 text-gray-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Buscar por empresa, bairro..."
            v-model="searchFilter"
            class="w-full bg-gray-100 border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-lg text-gray-800 focus:border-blue-600 focus:outline-none placeholder-gray-400"
          />
        </div>

        <div class="w-full sm:w-64">
          <select
            v-model="selectedNicheFilter"
            class="w-full bg-gray-100 border border-gray-200 rounded-xl px-3 py-2 text-lg text-gray-800 font-semibold focus:border-blue-600 focus:outline-none"
          >
            <option value="ALL">Todos os Nichos de Venda</option>
            <option v-for="n in NICHES" :key="n.id" :value="n.id">{{ n.name }}</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-if="portfolioLeads.length === 0" class="bg-white border border-gray-200 rounded-2xl p-12 text-center space-y-4">
      <div class="p-4 bg-gray-50 rounded-full w-16 h-16 mx-auto flex items-center justify-center text-blue-700">
        <Kanban class="w-8 h-8" />
      </div>
      <h3 class="text-lg font-bold text-gray-900">Sua carteira de leads está vazia no momento</h3>
      <p class="text-gray-600 text-lg max-w-md mx-auto">
        Utilize o Scraper no menu superior para buscar estabelecimentos por raio de distância e salvá-los no seu banco de dados Laravel.
      </p>
      <button @click="$emit('switch-to-scraper')" class="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-xl shadow-blue-600/25">
        Ir para o Scraper Geográfico
      </button>
    </div>

    <!-- Kanban Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 overflow-x-auto pb-4">
      <div
        v-for="stage in STAGES"
        :key="stage.id"
        :class="['flex flex-col rounded-2xl border p-3 space-y-3 min-h-[500px] bg-gray-50/70 shadow-xl', stage.color]"
      >
        <div class="space-y-1 pb-2 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <span class="font-extrabold text-lg text-gray-900 flex items-center space-x-1.5 truncate">
              <span>{{ stage.icon }}</span>
              <span>{{ stage.title }}</span>
            </span>
            <span class="bg-gray-50 text-blue-700 font-bold text-[10px] px-2 py-0.5 rounded-full border border-gray-300">
              {{ getStageMetrics(stage.id).count }}
            </span>
          </div>

          <div class="text-[11px] font-mono text-green-700 font-bold">
            {{ formatCurrency(getStageMetrics(stage.id).totalVal) }}
          </div>
        </div>

        <div class="flex-1 space-y-3 overflow-y-auto pr-0.5">
          <div v-if="getStageMetrics(stage.id).leads.length === 0" class="h-32 border-2 border-dashed border-gray-300 bg-white/50 rounded-xl flex items-center justify-center text-[11px] text-gray-400 text-center p-2 font-medium">
            Nenhum lead nesta etapa
          </div>
          <LeadCard
            v-for="lead in getStageMetrics(stage.id).leads"
            :key="lead.id"
            :lead="lead"
            :stages="STAGES"
            @open-modal="activeModalLead = $event"
            @move-stage="handleMoveStage"
            @delete-lead="$emit('delete-lead', $event)"
          />
        </div>
      </div>
    </div>

    <!-- Lead Modal -->
    <LeadModal
      v-if="activeModalLead"
      :lead="activeModalLead"
      :stages="STAGES"
      @close="activeModalLead = null"
      @update-lead="onModalUpdateLead"
    />
  </div>
</template>

<script>
export const STAGES = [
  { id: 'Prospecção', title: 'Prospecção', icon: '📥', color: 'bg-gray-100/50 border-gray-300' },
  { id: 'Primeiro Contato', title: 'Primeiro Contato', icon: '📞', color: 'bg-gray-100/50 border-gray-300' },
  { id: 'Proposta Enviada', title: 'Proposta Enviada', icon: '📄', color: 'bg-gray-100/50 border-gray-300' },
  { id: 'Negociação', title: 'Negociação', icon: '🤝', color: 'border-blue-600/40 bg-blue-50' },
  { id: 'Fechado', title: 'Fechado', icon: '✅', color: 'bg-gray-100/50 border-gray-300' },
  { id: 'Perdido', title: 'Perdido', icon: '❌', color: 'bg-gray-100/50 border-gray-300' }
];
</script>

<script setup>
import { ref, computed } from 'vue';
import confetti from 'canvas-confetti';
import { Kanban, Plus, Download, Search } from 'lucide-vue-next';
import LeadCard from './LeadCard.vue';
import LeadModal from './LeadModal.vue';
import { formatCurrency } from '../utils/formatters';
import { exportToCSV } from '../utils/exportUtils';
import { NICHES } from '../data/niches';

const props = defineProps({
  portfolioLeads: Array
});

const emit = defineEmits(['update-lead', 'delete-lead', 'switch-to-scraper']);

const activeModalLead = ref(null);
const searchFilter = ref('');
const selectedNicheFilter = ref('ALL');

const handleMoveStage = (leadId, newStage) => {
  emit('update-lead', leadId, { stage: newStage });
  if (newStage === 'Fechado') {
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
  }
};

const onModalUpdateLead = (id, updates) => {
  emit('update-lead', id, updates);
  if (activeModalLead.value && activeModalLead.value.id === id) {
    activeModalLead.value = { ...activeModalLead.value, ...updates };
  }
};

const filteredLeads = computed(() => {
  return (props.portfolioLeads || []).filter(lead => {
    const matchesSearch = (
      lead.name.toLowerCase().includes(searchFilter.value.toLowerCase()) ||
      lead.neighborhood.toLowerCase().includes(searchFilter.value.toLowerCase())
    );
    const matchesNiche = selectedNicheFilter.value === 'ALL' || (lead.niche_id || lead.nicheId) === selectedNicheFilter.value;
    return matchesSearch && matchesNiche;
  });
});

const getStageMetrics = (stageId) => {
  const stageLeads = filteredLeads.value.filter(l => l.stage === stageId);
  const totalVal = stageLeads.reduce((acc, curr) => acc + Number(curr.deal_value || curr.dealValue || 0), 0);
  return { count: stageLeads.length, totalVal, leads: stageLeads };
};
</script>
