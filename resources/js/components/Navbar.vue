<template>
  <header class="bg-gray-100 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <!-- Brand -->
        <div className="flex items-center space-x-3 cursor-pointer" @click="$emit('update:activeTab', 'scraper')">
          <div class="p-2.5 bg-gradient-to-tr from-cyan-600 to-blue-600 rounded-xl shadow-lg shadow-blue-600/20 text-white font-bold">
            <Target class="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div class="flex items-center space-x-2">
              <span class="font-extrabold text-xl tracking-tight bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 bg-clip-text text-transparent">
                LeadHunter
              </span>
              <span class="bg-blue-50 text-blue-600 text-xs font-semibold px-2 py-0.5 rounded-full border border-blue-200">
                Laravel + Vue.js
              </span>
            </div>
            <p class="text-[11px] text-gray-600 font-medium">CRM B2B & Web Scraper Geográfico</p>
          </div>
        </div>

        <!-- Quick Metrics -->
        <div class="hidden lg:flex items-center space-x-6 bg-gray-100 px-4 py-1.5 rounded-xl border border-gray-200">
          <div class="flex items-center space-x-2 text-xs">
            <Users class="w-4 h-4 text-blue-600" />
            <span class="text-gray-600">Carteira:</span>
            <span class="font-bold text-gray-600">{{ portfolioLeadsCount }} leads</span>
          </div>
          <div class="h-4 w-px bg-white" />
          <div class="flex items-center space-x-2 text-xs">
            <DollarSign class="w-4 h-4 text-emerald-400" />
            <span class="text-gray-600">Em Negociação:</span>
            <span class="font-bold text-emerald-400">{{ formatCurrency(totalPipelineValue) }}</span>
          </div>
          <div class="h-4 w-px bg-white" />
          <div class="flex items-center space-x-2 text-xs">
            <Award class="w-4 h-4 text-amber-400" />
            <span class="text-gray-600">Vendas Fechadas:</span>
            <span class="font-bold text-amber-400">{{ formatCurrency(wonValue) }}</span>
          </div>
        </div>

        <!-- Tabs -->
        <nav class="flex items-center space-x-1 sm:space-x-2">
          <button
            @click="$emit('update:activeTab', 'scraper')"
            :class="[
              'flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold transition-all',
              activeTab === 'scraper'
                ? 'bg-blue-50 text-gray-600 shadow-lg shadow-blue-600/20 font-bold'
                : 'text-gray-600 hover:bg-white hover:text-gray-900'
            ]"
          >
            <Search class="w-4 h-4" />
            <span class="hidden sm:inline">1. Scraper Geográfico</span>
            <span class="sm:hidden">Scraper</span>
          </button>

          <button
            @click="$emit('update:activeTab', 'kanban')"
            :class="[
              'flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold transition-all relative',
              activeTab === 'kanban'
                ? 'bg-blue-50 text-gray-600 shadow-lg shadow-blue-600/20 font-bold'
                : 'text-gray-600 hover:bg-white hover:text-gray-900'
            ]"
          >
            <Kanban class="w-4 h-4" />
            <span class="hidden sm:inline">2. Carteira & Funil</span>
            <span class="sm:hidden">Funil</span>
            <span v-if="portfolioLeadsCount > 0" class="text-[10px] px-1.5 py-0.2 rounded-full bg-white text-blue-600 font-bold ml-1">
              {{ portfolioLeadsCount }}
            </span>
          </button>

          <button
            @click="$emit('update:activeTab', 'analytics')"
            :class="[
              'flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold transition-all',
              activeTab === 'analytics'
                ? 'bg-blue-50 text-gray-600 shadow-lg shadow-blue-600/20 font-bold'
                : 'text-gray-600 hover:bg-white hover:text-gray-900'
            ]"
          >
            <BarChart3 class="w-4 h-4" />
            <span class="hidden sm:inline">3. Analytics</span>
            <span class="sm:hidden">Métricas</span>
          </button>
        </nav>
      </div>
    </div>
  </header>
</template>

<script setup>
import { Target, Search, Kanban, BarChart3, Users, DollarSign, Award } from 'lucide-vue-next';
import { formatCurrency } from '../utils/formatters';

defineProps({
  activeTab: String,
  portfolioLeadsCount: Number,
  totalPipelineValue: Number,
  wonValue: Number
});

defineEmits(['update:activeTab']);
</script>
