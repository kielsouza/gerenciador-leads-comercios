<template>
  <aside class="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0 overflow-y-auto shadow-sm hidden md:flex">
    <div class="p-6 border-b border-gray-200 flex flex-col items-center justify-center">
      <div class="flex items-center space-x-2 text-blue-700">
        <Target class="w-8 h-8" />
        <h1 class="text-xl font-bold tracking-tight text-gray-900">LeadHunter</h1>
      </div>
      <p class="text-sm text-gray-500 mt-1 font-medium">Plataforma B2B</p>
    </div>

    <nav class="flex-1 p-4 space-y-2">
      <button
        @click="$emit('update:active-tab', 'scraper')"
        :class="['w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-semibold text-sm transition-colors',
                 activeTab === 'scraper' ? 'bg-blue-50 text-blue-700 border border-blue-100 shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900']"
      >
        <Search class="w-5 h-5" />
        <span>Buscar Leads</span>
      </button>

      <button
        @click="$emit('update:active-tab', 'kanban')"
        :class="['w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-semibold text-sm transition-colors',
                 activeTab === 'kanban' ? 'bg-blue-50 text-blue-700 border border-blue-100 shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900']"
      >
        <Kanban class="w-5 h-5" />
        <span>Funil de Vendas</span>
      </button>

      <button
        @click="$emit('update:active-tab', 'analytics')"
        :class="['w-full flex items-center space-x-3 px-4 py-3 rounded-lg font-semibold text-sm transition-colors',
                 activeTab === 'analytics' ? 'bg-blue-50 text-blue-700 border border-blue-100 shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900']"
      >
        <BarChart3 class="w-5 h-5" />
        <span>Estatísticas</span>
      </button>
    </nav>

    <div class="p-4 border-t border-gray-200 bg-gray-50">
      <div class="space-y-3">
        <div class="flex flex-col text-sm">
          <span class="text-gray-500 font-medium">Carteira</span>
          <span class="font-bold text-gray-900">{{ portfolioLeadsCount }} leads</span>
        </div>
        <div class="flex flex-col text-sm">
          <span class="text-gray-500 font-medium">Valor no Funil</span>
          <span class="font-bold text-blue-700">{{ formatCurrency(totalPipelineValue) }}</span>
        </div>
        <div class="flex flex-col text-sm">
          <span class="text-gray-500 font-medium">Valor Fechado</span>
          <span class="font-bold text-green-600">{{ formatCurrency(wonValue) }}</span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { Target, Search, Kanban, BarChart3 } from 'lucide-vue-next';
import { formatCurrency } from '../utils/formatters';

defineProps({
  activeTab: String,
  portfolioLeadsCount: Number,
  totalPipelineValue: Number,
  wonValue: Number
});

defineEmits(['update:active-tab']);
</script>
