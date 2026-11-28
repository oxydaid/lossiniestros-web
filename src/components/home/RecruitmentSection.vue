<script setup lang="ts">
import { computed } from 'vue';
import { useSiteStore } from '@/stores/siteStore';

const siteStore = useSiteStore();
const recruitment = computed(() => siteStore.content.recruitment);
const brand = computed(() => siteStore.content.brand);
</script>

<template>
  <section id="join" class="py-28 sm:py-36 bg-surface border-y border-gold/20 relative overflow-hidden">
    <div
      class="absolute -right-16 -top-20 font-heading font-black text-[300px] text-white/[.015] select-none pointer-events-none"
      aria-hidden="true"
    >
      {{ brand.shortName }}
    </div>

    <div class="max-w-5xl mx-auto px-6 text-center relative z-10">
      <p class="text-gold text-[10px] tracking-[.4em] uppercase mb-7">
        {{ recruitment.eyebrow }}
      </p>

      <h2 class="font-heading font-black text-6xl sm:text-8xl lg:text-9xl uppercase leading-[.85]">
        {{ recruitment.titleTop }}<br />
        <span class="text-gold">{{ recruitment.titleAccent }}</span>
      </h2>

      <p class="text-white/55 text-sm sm:text-base mt-8 max-w-md mx-auto leading-8">
        {{ recruitment.description }}
      </p>

      <button
        type="button"
        class="inline-flex items-center gap-4 mt-11 bg-gold text-dark px-9 sm:px-12 py-5 text-[10px] sm:text-xs font-bold tracking-[.2em] uppercase hover:bg-cream transition cursor-pointer"
        @click="siteStore.openJoinModal"
      >
        <span>{{ recruitment.ctaText }}</span>
        <span class="text-lg" aria-hidden="true">↗</span>
      </button>

      <p class="text-white/35 text-[9px] tracking-[.2em] uppercase mt-7">
        {{ recruitment.helperText }}
      </p>
    </div>
  </section>
</template>
