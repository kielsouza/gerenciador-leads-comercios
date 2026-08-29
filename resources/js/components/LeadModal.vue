<template>
  <div v-if="lead" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-100/80 backdrop-blur-sm">
    <div class="bg-white border border-gray-200 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
      <!-- Modal Header -->
      <div class="bg-gray-100 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="p-2 bg-blue-600/20 text-blue-700 rounded-xl">
            <Building2 class="w-6 h-6" />
          </div>
          <div>
            <h3 class="text-lg font-extrabold text-gray-900 line-clamp-1">{{ lead.name }}</h3>
            <p class="text-lg text-blue-700 font-semibold">{{ lead.niche }}</p>
          </div>
        </div>
        <button @click="$emit('close')" class="p-2 text-gray-600 hover:text-gray-900 rounded-xl hover:bg-gray-50">
          <X class="w-5 h-5" />
        </button>
      </div>

      <!-- Modal Body -->
      <div class="p-6 space-y-6 overflow-y-auto">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-100/60 p-4 rounded-xl border border-gray-200">
          <div>
            <span class="text-[10px] text-gray-500 font-semibold block uppercase">Pessoa de Contato</span>
            <p class="text-lg font-bold text-gray-800">{{ lead.contact_person || lead.contactPerson || 'Não informado' }}</p>
          </div>

          <div>
            <span class="text-[10px] text-gray-500 font-semibold block uppercase">Telefone / WhatsApp</span>
            <div class="flex items-center space-x-2 mt-0.5">
              <p class="text-lg font-bold font-mono text-gray-800">{{ formatPhone(lead.phone) }}</p>
              <a
                v-if="lead.has_whatsapp || lead.hasWhatsApp"
                :href="getWhatsAppUrl(lead.phone_raw || lead.phoneRaw || lead.phone, lead.name, lead.niche)"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center space-x-1 px-2 py-0.5 bg-emerald-950 text-green-700 border border-emerald-800 rounded text-[10px] font-bold"
              >
                <MessageSquare class="w-3 h-3 fill-emerald-400" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div>
            <span class="text-[10px] text-gray-500 font-semibold block uppercase">Endereço Completo</span>
            <p class="text-lg text-gray-700 font-medium">{{ lead.address }}, {{ lead.neighborhood }} - {{ lead.city }}/{{ lead.state }}</p>
          </div>

          <div>
            <span class="text-[10px] text-gray-500 font-semibold block uppercase">CNPJ & Avaliação</span>
            <p class="text-lg text-gray-700 font-mono">{{ formatCNPJ(lead.cnpj) }} | ⭐ {{ lead.rating }}</p>
          </div>
        </div>

        <!-- Stage & Deal Value Editor -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-lg font-semibold text-gray-700 mb-1.5">Estágio no Funil Laravel</label>
            <select v-model="stage" @change="saveUpdates" class="w-full bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-lg font-semibold text-blue-600 focus:border-blue-600 focus:outline-none">
              <option v-for="s in stages" :key="s.id" :value="s.id">{{ s.icon }} {{ s.title }}</option>
            </select>
          </div>

          <div>
            <label class="block text-lg font-semibold text-gray-700 mb-1.5">Valor Estimado em R$</label>
            <div class="flex space-x-2">
              <input type="number" v-model.number="dealValue" class="w-full bg-gray-100 border border-gray-200 rounded-xl px-3 py-2.5 text-lg font-bold text-green-700 focus:border-blue-600 focus:outline-none font-mono" />
              <button type="button" @click="saveUpdates" class="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-xl shadow shrink-0">
                Salvar
              </button>
            </div>
          </div>
        </div>

        <!-- WhatsApp Call to Action -->
        <div class="bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-800/40 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="flex items-center space-x-3">
            <div class="p-2.5 bg-emerald-500 text-gray-900 rounded-xl font-bold">
              <MessageSquare class="w-5 h-5 fill-slate-950" />
            </div>
            <div>
              <h4 class="text-lg font-bold text-gray-900">Disparar Apresentação no WhatsApp</h4>
              <p class="text-lg text-gray-600">Abre conversa direta com mensagem customizada para este nicho.</p>
            </div>
          </div>

          <a
            :href="getWhatsAppUrl(lead.phone_raw || lead.phoneRaw || lead.phone, lead.name, lead.niche)"
            target="_blank"
            rel="noopener noreferrer"
            class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-500 text-white font-extrabold text-lg shadow-lg shadow-emerald-500/20 text-center"
          >
            Abrir WhatsApp Web
          </a>
        </div>

        <!-- Notes Section -->
        <div class="space-y-3">
          <h4 class="text-lg font-bold text-gray-800 flex items-center space-x-2">
            <FileText class="w-4 h-4 text-blue-700" />
            <span>Anotações & Histórico ({{ notes.length }})</span>
          </h4>

          <form @submit.prevent="addNote" class="space-y-2">
            <textarea
              v-model="newNoteText"
              placeholder="Escreva notas da negociação ou prazos..."
              rows="3"
              class="w-full bg-gray-100 border border-gray-200 rounded-xl p-3 text-lg text-gray-800 focus:border-blue-600 focus:outline-none placeholder-gray-400"
            />
            <div class="flex justify-end">
              <button type="submit" :disabled="!newNoteText.trim()" class="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-50 text-white font-bold text-lg rounded-xl shadow">
                <Plus class="w-3.5 h-3.5" />
                <span>Adicionar Anotação</span>
              </button>
            </div>
          </form>

          <div class="space-y-2 pt-2">
            <p v-if="notes.length === 0" class="text-lg text-gray-500 italic">Nenhuma anotação registrada ainda.</p>
            <div v-for="note in notes" :key="note.id" class="bg-gray-100 p-3 rounded-xl border border-gray-200 space-y-1">
              <div class="text-[10px] text-gray-500 font-mono">{{ formatDate(note.createdAt) }}</div>
              <p class="text-lg text-gray-700 whitespace-pre-wrap">{{ note.text }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-gray-100 px-6 py-3 border-t border-gray-200 flex justify-end">
        <button @click="$emit('close')" class="px-5 py-2 rounded-xl bg-gray-50 hover:bg-white text-gray-800 font-semibold text-lg">
          Fechar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { X, Building2, MessageSquare, FileText, Plus } from 'lucide-vue-next';
import { formatPhone, getWhatsAppUrl, formatCNPJ, formatDate } from '../utils/formatters';

const props = defineProps({
  lead: Object,
  stages: Array
});

const emit = defineEmits(['close', 'update-lead']);

const dealValue = ref(props.lead?.deal_value || props.lead?.dealValue || 0);
const stage = ref(props.lead?.stage || 'Prospecção');
const newNoteText = ref('');
const notes = ref(props.lead?.notes || []);

watch(() => props.lead, (newVal) => {
  if (newVal) {
    dealValue.value = newVal.deal_value || newVal.dealValue || 0;
    stage.value = newVal.stage || 'Prospecção';
    notes.value = newVal.notes || [];
  }
}, { immediate: true });

const saveUpdates = () => {
  emit('update-lead', props.lead.id, {
    deal_value: Number(dealValue.value),
    dealValue: Number(dealValue.value),
    stage: stage.value,
    notes: notes.value
  });
};

const addNote = () => {
  if (!newNoteText.value.trim()) return;
  const newNote = {
    id: 'note-' + Date.now(),
    text: newNoteText.value.trim(),
    createdAt: new Date().toISOString()
  };
  notes.value.unshift(newNote);
  newNoteText.value = '';
  saveUpdates();
};
</script>
