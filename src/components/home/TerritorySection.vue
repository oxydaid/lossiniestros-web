<script setup lang="ts">
import { computed } from 'vue';
import { useSiteStore } from '@/stores/siteStore';

const siteStore = useSiteStore();
const territory = computed(() => siteStore.content.territory);
</script>

<template>
  <section id="territory" class="min-h-[480px] sm:min-h-[550px] flex items-center relative overflow-hidden bg-dark">
    <img
      :src="territory.bgImageUrl"
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      class="absolute inset-0 w-full h-full object-cover"
    />
    <div
      class="absolute inset-0"
      style="background: linear-gradient(90deg, rgba(23, 22, 20, 0.78), rgba(23, 22, 20, 0.25));"
    />

    <div class="max-w-7xl mx-auto w-full px-6 lg:px-10 py-24 relative z-10">
      <div class="max-w-2xl">
        <p class="text-gold text-[10px] tracking-[.35em] uppercase mb-6">
          {{ territory.eyebrow }}
        </p>

        <h2 class="font-heading text-7xl sm:text-8xl lg:text-9xl font-black uppercase leading-[.85]">
          {{ territory.titleTop }}<br />
          <span class="text-gold">{{ territory.titleAccent }}</span>
        </h2>

        <div class="w-20 h-px bg-gold mt-9 mb-8"></div>

        <p class="text-white/75 text-sm sm:text-base leading-8 max-w-md">
          {{ territory.description }}
        </p>

        <div class="flex items-center gap-4 mt-9">
          <span class="w-2 h-2 bg-gold rounded-full" aria-hidden="true"></span>
          <span class="text-[10px] tracking-[.3em] text-white/65 uppercase">
            {{ territory.badgeText }}
          </span>
        </div>
      </div>
    </div>

    <div class="absolute bottom-8 right-6 lg:right-10 z-10 select-none pointer-events-none">
      <span class="font-heading text-7xl sm:text-9xl font-bold outline-text">
        {{ territory.watermark }}
      </span>
    </div>
  </section>
</template>
