<script setup lang="ts">
import { computed } from 'vue';
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  TransitionRoot,
} from '@headlessui/vue';
import { Award, Layers, Shield, X } from 'lucide-vue-next';
import type { Member } from '@/types/content';
import { renderSafeMarkdown } from '@/utils/markdown';

const props = defineProps<{
  member: Member | null;
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const renderedBio = computed(() => renderSafeMarkdown(props.member?.bio ?? ''));

const statusBadgeClass = computed(() => {
  switch (props.member?.status) {
    case 'Active':
      return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
    case 'Inactive':
      return 'border-amber-500/40 bg-amber-500/10 text-amber-300';
    case 'Retired':
      return 'border-white/20 bg-white/5 text-white/60';
    default:
      return 'border-gold/40 bg-gold/10 text-gold';
  }
});
</script>

<template>
  <TransitionRoot appear :show="open && Boolean(member)" as="template">
    <Dialog as="div" class="relative z-50" @close="emit('close')">
      <TransitionChild
        as="template"
        enter="duration-200 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-150 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black/85 backdrop-blur-sm" aria-hidden="true" />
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
              v-if="member"
              class="w-full max-w-5xl md:h-[min(620px,86vh)] bg-surface border border-gold/25 shadow-2xl overflow-hidden text-left"
            >
              <div class="grid md:grid-cols-12 md:h-full">
                <!-- Portrait (full bleed, consistent modal dimensions on desktop) -->
                <div class="md:col-span-5 relative bg-dark aspect-[3/4] md:aspect-auto md:h-full overflow-hidden">
                  <img
                    :src="member.avatar_url"
                    :alt="`Foto karakter ${member.ic_name}`"
                    class="w-full h-full object-cover object-top"
                  />
                  <div class="absolute inset-0 image-overlay" />

                  <div class="absolute top-4 left-4 flex flex-wrap gap-2">
                    <span
                      v-if="member.is_high_command"
                      class="inline-flex items-center gap-1 px-2.5 py-1 bg-gold text-dark text-[9px] font-bold tracking-[.2em] uppercase"
                    >
                      <Shield class="w-3 h-3" aria-hidden="true" />
                      High Command
                    </span>
                    <span
                      :class="[
                        'inline-flex items-center px-2.5 py-1 border text-[9px] tracking-[.2em] uppercase',
                        statusBadgeClass,
                      ]"
                    >
                      {{ member.status }}
                    </span>
                  </div>
                </div>

                <!-- Details & Biography -->
                <div class="md:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col md:h-full md:min-h-0">
                  <div class="shrink-0 flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <p class="text-[10px] tracking-[.3em] text-gold uppercase">
                        Dossier / In-Game Character
                      </p>
                      <DialogTitle
                        as="h2"
                        class="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-wide text-cream mt-1"
                      >
                        {{ member.ic_name }}
                      </DialogTitle>
                    </div>

                    <button
                      type="button"
                      class="p-2 text-white/50 hover:text-gold border border-white/10 hover:border-gold/50 transition cursor-pointer shrink-0"
                      aria-label="Tutup detail anggota"
                      @click="emit('close')"
                    >
                      <X class="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>

                  <div class="md:flex-1 md:overflow-y-auto md:pr-2">
                    <!-- Rank & Division Metadata -->
                    <div class="grid grid-cols-2 gap-4 py-5 border-b border-white/10">
                      <div class="bg-dark/50 border border-white/5 p-4">
                        <p class="text-[9px] tracking-[.25em] text-white/45 uppercase flex items-center gap-1.5">
                          <Award class="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                          Jabatan Kartel
                        </p>
                        <p class="font-heading text-xl sm:text-2xl uppercase text-gold mt-1">
                          {{ member.rank }}
                        </p>
                      </div>

                      <div class="bg-dark/50 border border-white/5 p-4">
                        <p class="text-[9px] tracking-[.25em] text-white/45 uppercase flex items-center gap-1.5">
                          <Layers class="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                          Divisi
                        </p>
                        <p class="font-heading text-xl sm:text-2xl uppercase text-cream mt-1">
                          {{ member.division }}
                        </p>
                      </div>
                    </div>

                    <!-- Biography rendered with @tailwindcss/typography -->
                    <div class="pt-5">
                      <p class="text-[10px] tracking-[.25em] text-white/45 uppercase mb-3">
                        Keterangan &amp; Biografi IC
                      </p>
                      <div
                        class="prose prose-sm sm:prose-base prose-invert prose-cartel max-w-none leading-relaxed"
                        v-html="renderedBio"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>
