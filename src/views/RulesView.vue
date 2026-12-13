<script setup lang="ts">
import { computed } from 'vue';
import { useHead, useSeoMeta } from '@unhead/vue';
import { Check, Shield, UserPlus } from 'lucide-vue-next';
import { useSiteStore } from '@/stores/siteStore';

const siteStore = useSiteStore();
const brand = computed(() => siteStore.content.brand);
const rules = computed(() => siteStore.content.rules);
const seo = computed(() => siteStore.content.seo);

const canonicalUrl = computed(
  () => (seo.value.canonicalBaseUrl || 'https://lossiniestros.vercel.app').replace(/\/+$/, '') + '/rules'
);

useSeoMeta({
  title: () => `Rules & Code of Conduct — ${brand.value.name}`,
  description: () => rules.value?.subtitle || `Aturan internal IC & OOC resmi ${brand.value.name}.`,
  robots: () => (seo.value.robotsIndex ? 'index, follow' : 'noindex, nofollow'),
  ogTitle: () => `Rules & Code of Conduct — ${brand.value.name}`,
  ogDescription: () => rules.value?.subtitle || '',
  ogSiteName: () => seo.value.ogSiteName || brand.value.name,
  ogUrl: () => canonicalUrl.value,
});

useHead({
  link: [{ rel: 'canonical', href: () => canonicalUrl.value }],
});
</script>

<template>
  <main class="flex-1 py-16 sm:py-24 px-6 lg:px-10 bg-dark">
    <div class="max-w-5xl mx-auto">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-white/10">
        <div>
          <p class="text-gold text-[10px] tracking-[.35em] uppercase mb-4 flex items-center gap-2">
            <Shield class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ rules.eyebrow }}</span>
          </p>
          <h1 class="font-heading text-5xl sm:text-7xl font-black uppercase leading-none">
            {{ rules.titleTop }} <span class="text-gold">{{ rules.titleAccent }}</span>
          </h1>
        </div>

        <div class="flex flex-col md:items-end gap-4">
          <p class="text-white/60 text-sm leading-7 max-w-md md:text-right">
            {{ rules.subtitle }}
          </p>
          <button
            type="button"
            class="inline-flex items-center gap-2 border border-gold/60 px-5 py-2.5 text-[10px] tracking-[.2em] uppercase text-gold hover:bg-gold hover:text-dark transition w-fit cursor-pointer"
            @click="siteStore.openJoinModal()"
          >
            <UserPlus class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ brand.navJoinText }}</span>
          </button>
        </div>
      </div>

      <div v-if="rules.groups?.length" class="grid md:grid-cols-2 gap-6 mt-10">
        <section
          v-for="(group, idx) in rules.groups"
          :key="idx"
          class="border border-white/10 bg-surface p-6 sm:p-7 space-y-5"
        >
          <div class="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
            <h2 class="font-heading text-2xl sm:text-3xl font-bold uppercase text-cream">
              {{ group.title }}
            </h2>
            <span
              v-if="group.tag"
              class="shrink-0 border border-gold/40 bg-gold/10 px-2.5 py-1 text-[10px] tracking-[.2em] uppercase text-gold"
            >
              {{ group.tag }}
            </span>
          </div>

          <ul class="space-y-3">
            <li
              v-for="(item, iIdx) in group.items"
              :key="iIdx"
              class="flex items-start gap-3 text-sm text-cream/85 leading-relaxed"
            >
              <Check class="w-4 h-4 text-gold shrink-0 mt-1" aria-hidden="true" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </main>
</template>
