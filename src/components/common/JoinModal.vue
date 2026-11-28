<script setup lang="ts">
import { computed } from 'vue';
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  TransitionRoot,
} from '@headlessui/vue';
import { Check, ExternalLink, MessageCircle, ShieldCheck, X } from 'lucide-vue-next';
import { useSiteStore } from '@/stores/siteStore';

const siteStore = useSiteStore();
const modal = computed(() => siteStore.content.joinModal);
</script>

<template>
  <TransitionRoot appear :show="siteStore.joinModalOpen" as="template">
    <Dialog as="div" class="relative z-50" @close="siteStore.closeJoinModal">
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
                  @click="siteStore.closeJoinModal"
                >
                  <X class="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <!-- Requirements List -->
              <div class="px-6 sm:px-8 py-6 bg-dark/40">
                <p class="text-[10px] tracking-[.3em] text-gold uppercase mb-4">
                  {{ modal.requirementsTitle }}
                </p>

                <ul class="grid sm:grid-cols-2 gap-2.5 max-h-[45vh] overflow-y-auto pr-1">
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

              <!-- Action Buttons: Discord & WhatsApp -->
              <div class="px-6 sm:px-8 py-6 border-t border-white/10 flex flex-col sm:flex-row gap-3">
                <a
                  :href="modal.discordUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex-1 inline-flex items-center justify-center gap-2.5 bg-gold hover:bg-cream text-dark px-6 py-4 text-xs font-bold tracking-[.18em] uppercase transition"
                >
                  <ExternalLink class="w-4 h-4" aria-hidden="true" />
                  <span>{{ modal.discordLabel }}</span>
                </a>

                <a
                  :href="modal.whatsappUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="flex-1 inline-flex items-center justify-center gap-2.5 border border-gold/60 hover:bg-gold hover:text-dark text-gold px-6 py-4 text-xs font-bold tracking-[.18em] uppercase transition"
                >
                  <MessageCircle class="w-4 h-4" aria-hidden="true" />
                  <span>{{ modal.whatsappLabel }}</span>
                </a>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>
