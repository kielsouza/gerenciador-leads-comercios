<template>
  <div class="min-h-screen bg-gray-50 text-gray-900 flex font-sans">
    <!-- Floating Toast Notification -->
    <div v-if="toastMessage" class="fixed top-6 right-6 z-50 bg-blue-600 text-gray-900 px-4 py-3 rounded-xl shadow-2xl font-bold text-sm flex items-center space-x-2 border border-blue-400">
      <CheckCircle2 class="w-5 h-5 text-gray-900" />
      <span>{{ toastMessage }}</span>
    </div>

    <Sidebar
      :active-tab="activeTab"
      @update:active-tab="activeTab = $event"
      :portfolio-leads-count="portfolioLeads.length"
      :total-pipeline-value="totalPipelineValue"
      :won-value="wonValue"
    />

    <div class="flex-1 flex flex-col min-w-0">
      <main class="flex-1 w-full p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <ScraperView
          v-if="activeTab === 'scraper'"
          :portfolio-leads="portfolioLeads"
          @add-to-portfolio="handleAddToPortfolio"
        />

        <KanbanBoard
          v-if="activeTab === 'kanban'"
          :portfolio-leads="portfolioLeads"
          @update-lead="handleUpdateLead"
          @delete-lead="handleDeleteLead"
          @switch-to-scraper="activeTab = 'scraper'"
        />

        <AnalyticsView
          v-if="activeTab === 'analytics'"
          :portfolio-leads="portfolioLeads"
        />
      </main>

      <footer class="border-t border-gray-200 bg-white py-4 text-center text-sm text-gray-500">
        <p>LeadHunter B2B — Plataforma em PHP Laravel & Vue.js 3 com Banco SQLite</p>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { CheckCircle2 } from 'lucide-vue-next';
import Sidebar from './components/Sidebar.vue';
import ScraperView from './components/ScraperView.vue';
import KanbanBoard from './components/KanbanBoard.vue';
import AnalyticsView from './components/AnalyticsView.vue';

const activeTab = ref('scraper');
const portfolioLeads = ref([]);
const toastMessage = ref(null);

const showNotification = (msg) => {
  toastMessage.value = msg;
  setTimeout(() => {
    toastMessage.value = null;
  }, 4000);
};

const fetchLeads = async () => {
  try {
    const resp = await axios.get('/api/leads');
    if (resp.data && resp.data.leads) {
      portfolioLeads.value = resp.data.leads;
    }
  } catch (err) {
    console.log('Backend Laravel offline - rodando carteira em memória.');
  }
};

onMounted(() => {
  fetchLeads();
});

const handleAddToPortfolio = async (newLeads) => {
  try {
    const resp = await axios.post('/api/leads', { leads: newLeads });
    if (resp.data && resp.data.leads) {
      portfolioLeads.value = [...resp.data.leads, ...portfolioLeads.value];
    } else {
      portfolioLeads.value = [...newLeads, ...portfolioLeads.value];
    }
    showNotification(`🎉 ${newLeads.length} lead(s) adicionado(s) à sua Carteira Laravel!`);
  } catch (err) {
    portfolioLeads.value = [...newLeads, ...portfolioLeads.value];
    showNotification(`🎉 ${newLeads.length} lead(s) adicionado(s) à Carteira!`);
  }
};

const handleUpdateLead = async (leadId, updates) => {
  try {
    await axios.put(`/api/leads/${leadId}`, updates);
  } catch (err) {
    console.warn('Update offline fallback');
  }

  portfolioLeads.value = portfolioLeads.value.map(l => (l.id === leadId ? { ...l, ...updates } : l));
};

const handleDeleteLead = async (leadId) => {
  try {
    await axios.delete(`/api/leads/${leadId}`);
  } catch (err) {
    console.warn('Delete offline fallback');
  }

  portfolioLeads.value = portfolioLeads.value.filter(l => l.id !== leadId);
  showNotification('Lead removido da carteira.');
};

const totalPipelineValue = computed(() => {
  return portfolioLeads.value.reduce((acc, curr) => acc + Number(curr.deal_value || curr.dealValue || 0), 0);
});

const wonValue = computed(() => {
  return portfolioLeads.value
    .filter(l => l.stage === 'Fechado')
    .reduce((acc, curr) => acc + Number(curr.deal_value || curr.dealValue || 0), 0);
});
</script>
