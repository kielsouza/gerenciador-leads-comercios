<template>
  <div class="space-y-8 pb-12">
    <div class="bg-white border border-gray-200 rounded-2xl p-6 shadow-xl">
      <h2 class="text-xl font-extrabold text-gray-900 flex items-center space-x-2">
        <BarChart3 class="w-6 h-6 text-blue-700" />
        <span>Analytics & Indicadores de Vendas (Laravel DB)</span>
      </h2>
      <p class="text-lg text-gray-600 mt-1">
        Acompanhe o desempenho comercial por nicho de mercado, taxa de conversão do funil e distribuição financeira.
      </p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="bg-white border border-gray-200 rounded-2xl p-5 shadow-lg space-y-2">
        <div class="flex items-center justify-between text-gray-600">
          <span class="text-lg font-semibold uppercase">Total na Carteira</span>
          <Users class="w-5 h-5 text-blue-700" />
        </div>
        <div class="text-3xl font-extrabold text-gray-900 font-mono">{{ totalLeads }}</div>
        <p class="text-[11px] text-gray-600">Leads ativos no pipeline</p>
      </div>

      <div class="bg-white border border-gray-200 rounded-2xl p-5 shadow-lg space-y-2">
        <div class="flex items-center justify-between text-gray-600">
          <span class="text-lg font-semibold uppercase">Valor em Pipeline</span>
          <DollarSign class="w-5 h-5 text-green-700" />
        </div>
        <div class="text-3xl font-extrabold text-green-700 font-mono">{{ formatCurrency(totalPipelineVal) }}</div>
        <p class="text-[11px] text-gray-600">Soma de todas as propostas</p>
      </div>

      <div class="bg-white border border-gray-200 rounded-2xl p-5 shadow-lg space-y-2">
        <div class="flex items-center justify-between text-gray-600">
          <span class="text-lg font-semibold uppercase">Vendas Fechadas</span>
          <Award class="w-5 h-5 text-amber-400" />
        </div>
        <div class="text-3xl font-extrabold text-amber-400 font-mono">{{ formatCurrency(wonValue) }}</div>
        <p class="text-[11px] text-gray-600">{{ wonLeads.length }} contratos fechados</p>
      </div>

      <div class="bg-white border border-gray-200 rounded-2xl p-5 shadow-lg space-y-2">
        <div class="flex items-center justify-between text-gray-600">
          <span class="text-lg font-semibold uppercase">Taxa de Conversão</span>
          <TrendingUp class="w-5 h-5 text-blue-400" />
        </div>
        <div class="text-3xl font-extrabold text-blue-600 font-mono">{{ conversionRate }}%</div>
        <p class="text-[11px] text-gray-600">Ticket Médio: {{ formatCurrency(avgDealValue) }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white border border-gray-200 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 class="text-lg font-bold text-gray-900 flex items-center space-x-2">
          <Layers class="w-4 h-4 text-blue-700" />
          <span>Distribuição por Estágio do Funil</span>
        </h3>

        <div class="space-y-3 pt-2">
          <div v-for="s in stageStats" :key="s.id" class="space-y-1">
            <div class="flex items-center justify-between text-lg">
              <span class="font-semibold text-gray-800 flex items-center space-x-1.5">
                <span>{{ s.icon }}</span>
                <span>{{ s.title }}</span>
              </span>
              <span class="font-mono text-gray-600">
                <strong class="text-gray-800">{{ s.count }}</strong> leads ({{ s.percent }}%) — {{ formatCurrency(s.value) }}
              </span>
            </div>
            <div class="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
              <div class="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all" :style="{ width: s.percent + '%' }" />
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white border border-gray-200 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 class="text-lg font-bold text-gray-900 flex items-center space-x-2">
          <PieChart class="w-4 h-4 text-blue-700" />
          <span>Desempenho por Nicho de Venda</span>
        </h3>

        <div v-if="nicheStats.length === 0" class="text-lg text-gray-500 italic py-8 text-center">Nenhum dado por nicho disponível.</div>
        <div v-else class="space-y-3 pt-2">
          <div v-for="niche in nicheStats" :key="niche.id" class="space-y-1">
            <div class="flex items-center justify-between text-lg">
              <span class="font-semibold text-gray-800 truncate max-w-[200px]">{{ niche.name }}</span>
              <span class="font-mono text-gray-600">
                <strong class="text-blue-600">{{ niche.count }}</strong> leads ({{ formatCurrency(niche.value) }})
              </span>
            </div>
            <div class="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden border border-gray-200">
              <div class="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full transition-all" :style="{ width: Math.round((niche.count / totalLeads) * 100) + '%' }" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { BarChart3, Users, DollarSign, Award, TrendingUp, Layers, PieChart } from 'lucide-vue-next';
import { formatCurrency } from '../utils/formatters';
import { NICHES } from '../data/niches';
import { STAGES } from './KanbanBoard.vue';

const props = defineProps({
  portfolioLeads: Array
});

const totalLeads = computed(() => (props.portfolioLeads || []).length);
const totalPipelineVal = computed(() => (props.portfolioLeads || []).reduce((acc, curr) => acc + Number(curr.deal_value || curr.dealValue || 0), 0));
const wonLeads = computed(() => (props.portfolioLeads || []).filter(l => l.stage === 'Fechado'));
const wonValue = computed(() => wonLeads.value.reduce((acc, curr) => acc + Number(curr.deal_value || curr.dealValue || 0), 0));
const conversionRate = computed(() => totalLeads.value > 0 ? ((wonLeads.value.length / totalLeads.value) * 100).toFixed(1) : 0);
const avgDealValue = computed(() => totalLeads.value > 0 ? Math.round(totalPipelineVal.value / totalLeads.value) : 0);

const stageStats = computed(() => {
  return STAGES.map(stage => {
    const stageLeads = (props.portfolioLeads || []).filter(l => l.stage === stage.id);
    const value = stageLeads.reduce((acc, curr) => acc + Number(curr.deal_value || curr.dealValue || 0), 0);
    const percent = totalLeads.value > 0 ? Math.round((stageLeads.length / totalLeads.value) * 100) : 0;
    return { ...stage, count: stageLeads.length, value, percent };
  });
});

const nicheStats = computed(() => {
  return NICHES.map(niche => {
    const nicheLeads = (props.portfolioLeads || []).filter(l => (l.niche_id || l.nicheId) === niche.id || l.niche === niche.name);
    const value = nicheLeads.reduce((acc, curr) => acc + Number(curr.deal_value || curr.dealValue || 0), 0);
    return { ...niche, count: nicheLeads.length, value };
  }).filter(n => n.count > 0).sort((a, b) => b.count - a.count);
});
</script>
