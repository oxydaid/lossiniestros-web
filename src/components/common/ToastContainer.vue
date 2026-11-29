<script setup lang="ts">
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-vue-next';
import { useToastStore } from '@/stores/toastStore';

const toast = useToastStore();
</script>

<template>
  <div
    data-toast-container
    aria-live="polite"
    aria-atomic="true"
    class="fixed bottom-5 right-5 z-[90] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    @pointerdown.stop
    @mousedown.stop
  >
    <TransitionGroup
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-2"
    >
      <div
        v-for="item in toast.items"
        :key="item.id"
        role="status"
        :class="[
          'pointer-events-auto flex items-start gap-3 px-4 py-3.5 border shadow-xl backdrop-blur-md text-xs',
          item.type === 'success'
            ? 'bg-surface/95 border-gold/60 text-cream'
            : item.type === 'error'
              ? 'bg-red-950/95 border-red-500/60 text-red-100'
              : 'bg-surface/95 border-white/20 text-cream',
        ]"
      >
        <CheckCircle2 v-if="item.type === 'success'" class="w-4 h-4 text-gold shrink-0 mt-0.5" />
        <AlertCircle v-else-if="item.type === 'error'" class="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
        <Info v-else class="w-4 h-4 text-gold shrink-0 mt-0.5" />

        <p class="flex-1 leading-relaxed">{{ item.message }}</p>

        <button
          type="button"
          class="text-white/50 hover:text-white cursor-pointer"
          aria-label="Tutup notifikasi"
          @click="toast.dismiss(item.id)"
        >
          <X class="w-4 h-4" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
