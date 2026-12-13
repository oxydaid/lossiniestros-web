<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  TransitionRoot,
} from '@headlessui/vue';
import { BookOpen, Check, ExternalLink, MessageCircle, Send, ShieldCheck, UserPlus, X } from 'lucide-vue-next';
import { api } from '@/services/api';
import { useSiteStore } from '@/stores/siteStore';
import { useToastStore } from '@/stores/toastStore';

const siteStore = useSiteStore();
const toast = useToastStore();
const modal = computed(() => siteStore.content.joinModal);

const activeTab = ref<'info' | 'form'>('info');
const submitting = ref(false);
const submittedSuccess = ref(false);
const errorMessage = ref('');

const form = reactive({
  ic_name: '',
  ooc_age: '',
  discord_tag: '',
  active_hours: '',
  rp_experience: '',
  reason: '',
  hp_check: '',
});

function resetForm() {
  form.ic_name = '';
  form.ooc_age = '';
  form.discord_tag = '';
  form.active_hours = '';
  form.rp_experience = '';
  form.reason = '';
}

function handleClose() {
  siteStore.closeJoinModal();
  errorMessage.value = '';
}

async function handleSubmit() {
  errorMessage.value = '';
  submitting.value = true;
  try {
    await api.submitApplication({
      ic_name: form.ic_name.trim(),
      ooc_age: form.ooc_age.trim() ? Number(form.ooc_age) : null,
      discord_tag: form.discord_tag.trim(),
      active_hours: form.active_hours.trim(),
      rp_experience: form.rp_experience.trim(),
      reason: form.reason.trim(),
      hp_check: form.hp_check,
    });
    submittedSuccess.value = true;
    resetForm();
    toast.success('Lamaran berhasil dikirim! High Command akan menghubungi Anda melalui Discord.');
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Gagal mengirim lamaran.';
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <TransitionRoot appear :show="siteStore.joinModalOpen" as="template">
    <Dialog as="div" class="relative z-50" @close="handleClose">
      <TransitionChild
        as="template"
        enter="duration-200 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-150 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black/80 backdrop-blur-sm" aria-hidden="true" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto p-4 sm:p-6">
        <div class="flex min-h-full items-center justify-center">
          <TransitionChild
            as="template"
            enter="duration-200 ease-out"
            enter-from="opacity-0 scale-95 translate-y-2"
            enter-to="opacity-100 scale-100 translate-y-0"
            leave="duration-150 ease-in"
            leave-from="opacity-100 scale-100 translate-y-0"
            leave-to="opacity-0 scale-95 translate-y-2"
          >
            <DialogPanel
              class="w-full max-w-2xl bg-surface border border-gold/30 shadow-2xl overflow-hidden text-left"
            >
              <!-- Header -->
              <div class="px-6 sm:px-8 pt-7 pb-5 border-b border-white/10 flex items-start justify-between gap-4">
                <div>
                  <p class="text-[10px] tracking-[.35em] text-gold uppercase flex items-center gap-2">
                    <ShieldCheck class="w-3.5 h-3.5" aria-hidden="true" />
                    {{ modal.eyebrow }}
                  </p>
                  <DialogTitle
                    as="h2"
                    class="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-wide text-cream mt-2"
                  >
                    {{ modal.title }}
                  </DialogTitle>
                  <p class="text-xs sm:text-sm text-white/60 mt-2 leading-relaxed">
                    {{ modal.subtitle }}
                  </p>
                </div>

                <button
                  type="button"
                  class="p-2 text-white/50 hover:text-gold border border-white/10 hover:border-gold/50 transition cursor-pointer shrink-0"
                  aria-label="Tutup modal"
                  @click="handleClose"
                >
                  <X class="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <!-- Tabs -->
              <div class="px-6 sm:px-8 border-b border-white/10 bg-dark/60 flex items-center justify-between gap-3">
                <div class="flex gap-1">
                  <button
                    type="button"
                    :class="[
                      'px-4 py-3 text-[11px] font-bold tracking-[.18em] uppercase border-b-2 transition cursor-pointer',
                      activeTab === 'info'
                        ? 'border-gold text-gold'
                        : 'border-transparent text-white/55 hover:text-cream',
                    ]"
                    @click="activeTab = 'info'"
                  >
                    Info &amp; Syarat
                  </button>
                  <button
                    type="button"
                    :class="[
                      'inline-flex items-center gap-1.5 px-4 py-3 text-[11px] font-bold tracking-[.18em] uppercase border-b-2 transition cursor-pointer',
                      activeTab === 'form'
                        ? 'border-gold text-gold'
                        : 'border-transparent text-white/55 hover:text-cream',
                    ]"
                    @click="
                      activeTab = 'form';
                      submittedSuccess = false;
                    "
                  >
                    <UserPlus class="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Form Lamaran</span>
                  </button>
                </div>

                <RouterLink
                  to="/rules"
                  class="hidden sm:inline-flex items-center gap-1.5 text-[10px] tracking-[.18em] uppercase text-white/55 hover:text-gold transition"
                  @click="handleClose"
                >
                  <BookOpen class="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Lihat Rules</span>
                </RouterLink>
              </div>

              <!-- Tab 1: Requirements List -->
              <div v-if="activeTab === 'info'">
                <div class="px-6 sm:px-8 py-6 bg-dark/40">
                  <p class="text-[10px] tracking-[.3em] text-gold uppercase mb-4">
                    {{ modal.requirementsTitle }}
                  </p>

                  <ul class="grid sm:grid-cols-2 gap-2.5 max-h-[42vh] overflow-y-auto pr-1">
                    <li
                      v-for="(req, idx) in modal.requirements"
                      :key="idx"
                      class="flex items-start gap-2.5 bg-surface2/80 border border-white/5 px-3.5 py-2.5 text-xs text-cream/90 leading-relaxed"
                    >
                      <Check class="w-4 h-4 text-gold shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{{ req }}</span>
                    </li>
                  </ul>
                </div>

                <!-- Action Buttons: Apply / Discord / WhatsApp -->
                <div class="px-6 sm:px-8 py-5 border-t border-white/10 space-y-3">
                  <button
                    type="button"
                    class="w-full inline-flex items-center justify-center gap-2.5 bg-gold hover:bg-cream text-dark px-6 py-3.5 text-xs font-bold tracking-[.18em] uppercase transition cursor-pointer"
                    @click="activeTab = 'form'"
                  >
                    <Send class="w-4 h-4" aria-hidden="true" />
                    <span>Isi Form Pendaftaran Langsung</span>
                  </button>

                  <div class="flex flex-col sm:flex-row gap-3">
                    <a
                      :href="modal.discordUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="flex-1 inline-flex items-center justify-center gap-2 border border-gold/60 hover:bg-gold hover:text-dark text-gold px-5 py-3 text-[11px] font-bold tracking-[.18em] uppercase transition"
                    >
                      <ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{{ modal.discordLabel }}</span>
                    </a>

                    <a
                      :href="modal.whatsappUrl"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="flex-1 inline-flex items-center justify-center gap-2 border border-white/20 hover:border-gold hover:text-gold text-white/80 px-5 py-3 text-[11px] font-bold tracking-[.18em] uppercase transition"
                    >
                      <MessageCircle class="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{{ modal.whatsappLabel }}</span>
                    </a>
                  </div>
                </div>
              </div>

              <!-- Tab 2: Application Form -->
              <form v-else class="px-6 sm:px-8 py-6 bg-dark/40 space-y-4 max-h-[65vh] overflow-y-auto" @submit.prevent="handleSubmit">
                <div
                  v-if="submittedSuccess"
                  class="border border-emerald-500/40 bg-emerald-950/30 p-4 text-xs text-emerald-200 space-y-2"
                >
                  <p class="font-bold uppercase tracking-wider text-emerald-300">Lamaran Terkirim!</p>
                  <p class="leading-relaxed">
                    Data pendaftaran Anda sudah diterima tim High Command. Pastikan DM Discord Anda terbuka atau segera bergabung ke Discord resmi kami.
                  </p>
                </div>

                <p v-if="errorMessage" role="alert" class="border border-red-500/40 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-300">
                  {{ errorMessage }}
                </p>

                <!-- Honeypot: hidden from people, filled in by bots. -->
                <input v-model="form.hp_check" type="text" name="hp_check" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />

                <div class="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label for="rec-ic-name" class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">
                      Nama In-Character (IC) *
                    </label>
                    <input
                      id="rec-ic-name"
                      v-model="form.ic_name"
                      type="text"
                      required
                      placeholder="Contoh: Mateo Mendoza"
                      class="w-full bg-surface border border-white/15 focus:border-gold px-3.5 py-2.5 text-sm text-cream outline-none transition"
                    />
                  </div>
                  <div>
                    <label for="rec-discord" class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">
                      Username Discord *
                    </label>
                    <input
                      id="rec-discord"
                      v-model="form.discord_tag"
                      type="text"
                      required
                      placeholder="Contoh: mateo#1234 / @mateo"
                      class="w-full bg-surface border border-white/15 focus:border-gold px-3.5 py-2.5 text-sm text-cream outline-none transition"
                    />
                  </div>
                </div>

                <div class="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label for="rec-age" class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">
                      Umur OOC
                    </label>
                    <input
                      id="rec-age"
                      v-model="form.ooc_age"
                      type="number"
                      min="10"
                      max="99"
                      placeholder="Contoh: 20"
                      class="w-full bg-surface border border-white/15 focus:border-gold px-3.5 py-2.5 text-sm text-cream outline-none transition"
                    />
                  </div>
                  <div>
                    <label for="rec-hours" class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">
                      Jam Aktif Bermain
                    </label>
                    <input
                      id="rec-hours"
                      v-model="form.active_hours"
                      type="text"
                      placeholder="Contoh: Malam 19:00 - 01:00 WIB"
                      class="w-full bg-surface border border-white/15 focus:border-gold px-3.5 py-2.5 text-sm text-cream outline-none transition"
                    />
                  </div>
                </div>

                <div>
                  <label for="rec-exp" class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">
                    Pengalaman Roleplay Sebelumnya
                  </label>
                  <textarea
                    id="rec-exp"
                    v-model="form.rp_experience"
                    rows="2"
                    placeholder="Ceritakan singkat pengalaman faction/RP Anda di kota sebelumnya..."
                    class="w-full bg-surface border border-white/15 focus:border-gold px-3.5 py-2.5 text-sm text-cream outline-none transition resize-y"
                  />
                </div>

                <div>
                  <label for="rec-reason" class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">
                    Alasan Ingin Bergabung &amp; Kontribusi *
                  </label>
                  <textarea
                    id="rec-reason"
                    v-model="form.reason"
                    rows="3"
                    required
                    placeholder="Jelaskan motivasi karakter IC Anda dan hal yang bisa Anda kontribusikan..."
                    class="w-full bg-surface border border-white/15 focus:border-gold px-3.5 py-2.5 text-sm text-cream outline-none transition resize-y"
                  />
                </div>

                <div class="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    :disabled="submitting"
                    class="flex-1 inline-flex items-center justify-center gap-2 bg-gold hover:bg-cream disabled:opacity-50 text-dark px-6 py-3.5 text-xs font-bold tracking-[.18em] uppercase transition cursor-pointer"
                  >
                    <Send class="w-4 h-4" aria-hidden="true" />
                    <span>{{ submitting ? 'Mengirim...' : 'Kirim Lamaran' }}</span>
                  </button>
                  <button
                    type="button"
                    class="border border-white/15 hover:border-gold px-5 py-3.5 text-xs uppercase tracking-[.18em] text-white/70 hover:text-gold transition cursor-pointer"
                    @click="activeTab = 'info'"
                  >
                    Kembali
                  </button>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>
