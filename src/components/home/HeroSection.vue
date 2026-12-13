<script setup lang="ts">
import { computed } from 'vue';
import { useSiteStore } from '@/stores/siteStore';

const siteStore = useSiteStore();
const hero = computed(() => siteStore.content.hero);
const brand = computed(() => siteStore.content.brand);

const isAnchorLink = computed(() => hero.value.primaryBtnHref.startsWith('#'));
</script>

<template>
  <section class="relative min-h-[700px] min-h-[100svh] flex items-center py-28 md:py-32 overflow-hidden bg-dark">
    <!-- Background Image -->
    <img
      :src="hero.bgImageUrl"
      alt=""
      aria-hidden="true"
      decoding="async"
      class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none opacity-45"
    />

    <!-- Responsive Contrast Gradients -->
    <div
      class="absolute inset-0 hidden md:block pointer-events-none"
      style="
        background:
          linear-gradient(180deg, color-mix(in srgb, var(--color-dark) 85%, transparent) 0%, color-mix(in srgb, var(--color-dark) 55%, transparent) 45%, var(--color-dark) 100%),
          linear-gradient(90deg, color-mix(in srgb, var(--color-dark) 55%, transparent) 0%, color-mix(in srgb, var(--color-dark) 78%, transparent) 55%, color-mix(in srgb, var(--color-dark) 94%, transparent) 100%);
      "
    />
    <div
      class="absolute inset-0 md:hidden pointer-events-none"
      style="
        background: linear-gradient(180deg, color-mix(in srgb, var(--color-dark) 72%, transparent) 0%, color-mix(in srgb, var(--color-dark) 85%, transparent) 55%, var(--color-dark) 100%);
      "
    />

    <div class="relative z-10 max-w-7xl w-full mx-auto px-6 lg:px-10 pt-14 md:pt-10 pb-8">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-center">
        <!-- LEFT (Desktop): Hero Character & SUV Artwork -->
        <div
          v-if="hero.characterImageUrl"
          class="md:col-span-6 lg:col-span-6 order-2 md:order-1 relative flex items-center justify-center"
        >
          <div
            class="absolute inset-6 rounded-full blur-3xl opacity-30 pointer-events-none"
            style="background: radial-gradient(circle, rgba(201, 154, 84, 0.55) 0%, rgba(124, 58, 237, 0.3) 55%, transparent 75%);"
            aria-hidden="true"
          />
          <img
            :src="hero.characterImageUrl"
            :alt="`${brand.name} Artwork`"
            fetchpriority="high"
            decoding="async"
            class="relative z-10 w-full max-w-[340px] sm:max-w-[440px] md:max-w-full h-auto object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.85)] select-none"
          />
        </div>

        <!-- RIGHT (Desktop): Hero Copy & CTA -->
        <div
          :class="[
            'order-1 md:order-2 text-center md:text-left',
            hero.characterImageUrl ? 'md:col-span-6 lg:col-span-6' : 'md:col-span-12 max-w-4xl',
          ]"
        >
          <div class="flex items-center justify-center md:justify-start gap-3 mb-7">
            <span class="w-8 h-px bg-gold"></span>
            <span class="text-gold text-[10px] sm:text-xs tracking-[.35em] uppercase">
              {{ hero.eyebrow }}
            </span>
            <span class="w-8 h-px bg-gold md:hidden"></span>
          </div>

          <h1 class="font-heading font-black uppercase leading-[.84] tracking-tight text-[clamp(3.75rem,7.2vw,7rem)]">
            {{ hero.titleTop }}
            <span class="block text-gold">{{ hero.titleAccent }}</span>
          </h1>

          <p class="mt-7 text-white/70 max-w-lg mx-auto md:mx-0 leading-7 text-sm sm:text-base">
            {{ hero.subtitle }}
          </p>

          <div class="flex flex-nowrap justify-center md:justify-start items-center gap-2 sm:gap-4 mt-9">
            <a
              v-if="isAnchorLink"
              :href="hero.primaryBtnHref"
              class="whitespace-nowrap bg-accent hover:bg-gold text-dark px-5 sm:px-8 py-4 text-[10px] sm:text-xs font-bold uppercase tracking-wider sm:tracking-widest transition"
            >
              {{ hero.primaryBtnText }}
            </a>
            <RouterLink
              v-else
              :to="hero.primaryBtnHref"
              class="whitespace-nowrap bg-accent hover:bg-gold text-dark px-5 sm:px-8 py-4 text-[10px] sm:text-xs font-bold uppercase tracking-wider sm:tracking-widest transition"
            >
              {{ hero.primaryBtnText }}
            </RouterLink>

            <button
              type="button"
              class="whitespace-nowrap border border-white/25 hover:border-gold hover:text-gold px-5 sm:px-8 py-4 text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest transition cursor-pointer"
              @click="siteStore.openJoinModal"
            >
              {{ hero.secondaryBtnText }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="absolute bottom-8 inset-x-0 px-6 lg:px-10 z-10">
      <div class="max-w-7xl mx-auto flex items-center justify-between">
        <div class="flex items-center gap-3">
          <span class="w-10 h-px bg-gold"></span>
          <span class="text-[9px] sm:text-[10px] tracking-[.3em] text-white/45 uppercase">
            {{ hero.bottomMotif }}
          </span>
        </div>

        <div class="text-[10px] tracking-widest text-white/35">
          {{ hero.codeLabel }}
        </div>
      </div>
    </div>
  </section>
</template>
