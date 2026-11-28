<script setup lang="ts">
import { computed } from 'vue';
import { useSiteStore } from '@/stores/siteStore';

const siteStore = useSiteStore();
const identity = computed(() => siteStore.content.identity);
</script>

<template>
  <section id="identity" class="py-28 lg:py-36 px-6 lg:px-10 relative">
    <div class="max-w-7xl mx-auto">
      <div class="grid md:grid-cols-2 gap-16 lg:gap-24 items-center">
        <div>
          <p class="text-gold text-[10px] tracking-[.35em] uppercase mb-6">
            {{ identity.eyebrow }}
          </p>

          <h2 class="font-heading text-6xl sm:text-7xl lg:text-8xl font-bold uppercase leading-[.9]">
            {{ identity.titleLine1 }}<br />
            {{ identity.titleLine2 }}<br />
            <span class="text-gold">{{ identity.titleAccent }}</span>
          </h2>

          <div class="w-20 h-px gold-line mt-9"></div>
        </div>

        <div>
          <p class="text-white/70 text-sm sm:text-base leading-8">
            {{ identity.paragraph1 }}
          </p>

          <p class="text-white/55 text-sm leading-8 mt-5">
            {{ identity.paragraph2 }}
          </p>

          <div class="grid grid-cols-2 gap-6 border-t border-white/10 mt-10 pt-8">
            <div v-for="(stat, idx) in identity.stats" :key="idx">
              <p class="text-[9px] text-white/40 tracking-[.25em] uppercase">
                {{ stat.label }}
              </p>
              <p
                :class="[
                  'font-heading text-2xl sm:text-3xl uppercase mt-2',
                  stat.accent ? 'text-gold' : 'text-cream',
                ]"
              >
                {{ stat.value }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
