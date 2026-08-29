<template>
  <div class="bg-white border border-gray-200 shadow-sm hover:border-blue-600/50 rounded-xl p-4 shadow-lg hover:shadow-blue-600/10 transition-all duration-200 group space-y-3 relative">
    <div class="flex items-start justify-between">
      <div class="space-y-1 cursor-pointer" @click="$emit('open-modal', lead)">
        <h4 class="font-bold text-gray-900 text-lg group-hover:text-blue-700 transition-colors line-clamp-1">
          {{ lead.name }}
        </h4>
        <div class="flex items-center space-x-2">
          <span class="bg-gray-50 text-blue-600 text-[10px] font-semibold px-2 py-0.5 rounded border border-gray-300">
            {{ lead.niche }}
          </span>
        </div>
      </div>

      <button @click="$emit('delete-lead', lead.id)" class="text-gray-400 hover:text-rose-400 p-1 rounded transition-colors" title="Remover da Carteira">
        <Trash2 class="w-3.5 h-3.5" />
      </button>
    </div>

    <div class="text-lg text-gray-600 space-y-1">
      <div class="flex items-center space-x-1.5 text-gray-700">
        <MapPin class="w-3.5 h-3.5 text-blue-700 shrink-0" />
        <span class="truncate">{{ lead.neighborhood }}, {{ lead.city }}</span>
      </div>
      <div class="flex items-center space-x-1.5 text-gray-600">
        <span class="text-gray-500 font-semibold">Contato:</span>
        <span class="text-gray-800">{{ lead.contact_person || lead.contactPerson }}</span>
      </div>
    </div>

    <div class="flex items-center justify-between pt-1 border-t border-gray-200/80">
      <div>
        <span class="text-[10px] text-gray-500 font-semibold block uppercase">Valor Estimado</span>
        <span class="font-extrabold text-lg text-green-700 font-mono">
          {{ formatCurrency(lead.deal_value || lead.dealValue) }}
        </span>
      </div>

      <div v-if="lead.notes && lead.notes.length > 0" class="flex items-center space-x-1 text-lg text-gray-600 bg-gray-100 px-2 py-1 rounded-md border border-gray-200">
        <FileText class="w-3 h-3 text-blue-700" />
        <span>{{ lead.notes.length }} nota{{ lead.notes.length > 1 ? 's' : '' }}</span>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-2 pt-1">
      <a
        v-if="lead.has_whatsapp || lead.hasWhatsApp"
        :href="getWhatsAppUrl(lead.phone_raw || lead.phoneRaw || lead.phone, lead.name, lead.niche)"
        target="_blank"
        rel="noopener noreferrer"
        class="flex items-center justify-center space-x-1.5 bg-green-600 hover:bg-green-700 text-white font-bold text-lg py-1.5 px-2 rounded-lg transition-all shadow-md shadow-green-600/20"
      >
        <MessageSquare class="w-3.5 h-3.5 fill-slate-950" />
        <span>WhatsApp</span>
      </a>
      <a
        v-else
        :href="'tel:' + (lead.phone_raw || lead.phoneRaw || lead.phone)"
        class="flex items-center justify-center space-x-1.5 bg-gray-50 hover:bg-white text-gray-800 font-semibold text-lg py-1.5 px-2 rounded-lg transition-all"
      >
        <Phone class="w-3.5 h-3.5 text-blue-700" />
        <span>Ligar</span>
      </a>

      <button @click="$emit('open-modal', lead)" class="flex items-center justify-center space-x-1 bg-gray-50 hover:bg-white text-gray-800 font-semibold text-lg py-1.5 px-2 rounded-lg border border-gray-300">
        <Edit3 class="w-3.5 h-3.5 text-gray-600" />
        <span>Detalhes</span>
      </button>
    </div>

    <div class="flex items-center justify-between pt-2 border-t border-gray-200/60 text-lg">
      <button v-if="prevStage" @click="$emit('move-stage', lead.id, prevStage.id)" class="flex items-center space-x-1 text-gray-600 hover:text-blue-700 text-[11px] font-semibold">
        <ChevronLeft class="w-3.5 h-3.5" />
        <span class="truncate max-w-[80px]">{{ prevStage.title.split('/')[0] }}</span>
      </button>
      <div v-else />

      <button v-if="nextStage" @click="$emit('move-stage', lead.id, nextStage.id)" class="flex items-center space-x-1 text-gray-600 hover:text-blue-700 text-[11px] font-semibold ml-auto">
        <span class="truncate max-w-[80px]">{{ nextStage.title.split('/')[0] }}</span>
        <ChevronRight class="w-3.5 h-3.5" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Trash2, MapPin, FileText, MessageSquare, Phone, Edit3, ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { formatCurrency, getWhatsAppUrl } from '../utils/formatters';

const props = defineProps({
  lead: Object,
  stages: Array
});

defineEmits(['open-modal', 'move-stage', 'delete-lead']);

const currentStageIndex = computed(() => props.stages.findIndex(s => s.id === props.lead.stage));
const prevStage = computed(() => currentStageIndex.value > 0 ? props.stages[currentStageIndex.value - 1] : null);
const nextStage = computed(() => currentStageIndex.value < props.stages.length - 1 ? props.stages[currentStageIndex.value + 1] : null);
</script>
