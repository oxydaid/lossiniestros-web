<script setup lang="ts">
import { computed } from 'vue';
import { MapPin } from 'lucide-vue-next';
import { useSiteStore } from '@/stores/siteStore';

const siteStore = useSiteStore();
const territory = computed(() => siteStore.content.territory);
</script>

<template>
  <section id="territory" class="min-h-[480px] sm:min-h-[580px] flex items-center relative overflow-hidden bg-dark">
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
      style="background: linear-gradient(90deg, color-mix(in srgb, var(--color-dark) 88%, transparent), color-mix(in srgb, var(--color-dark) 35%, transparent));"
    />

    <div class="max-w-7xl mx-auto w-full px-6 lg:px-10 py-20 sm:py-24 relative z-10">
      <div class="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div class="lg:col-span-6">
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

        <div v-if="territory.zones?.length" class="lg:col-span-6 space-y-3">
          <div
            v-for="(zone, idx) in territory.zones"
            :key="idx"
            class="border border-white/15 bg-dark/80 backdrop-blur-sm p-4 sm:p-5 hover:border-gold/50 transition"
          >
            <div class="flex items-center justify-between gap-3">
              <h3 class="font-heading text-xl sm:text-2xl font-bold uppercase text-cream flex items-center gap-2">
                <MapPin class="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                <span>{{ zone.name }}</span>
              </h3>
              <span
                v-if="zone.tag"
                class="shrink-0 border border-gold/40 bg-gold/10 px-2 py-0.5 text-[9px] tracking-[.2em] uppercase text-gold"
              >
                {{ zone.tag }}
              </span>
            </div>
            <p v-if="zone.description" class="text-xs sm:text-sm text-white/65 leading-relaxed mt-2">
              {{ zone.description }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <div class="hidden sm:block absolute bottom-6 right-6 lg:right-10 z-0 select-none pointer-events-none opacity-45">
      <span class="font-heading text-7xl sm:text-9xl font-bold outline-text">
        {{ territory.watermark }}
      </span>
    </div>
  </section>
</template>
