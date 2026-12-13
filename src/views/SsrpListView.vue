<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useSeoMeta } from '@unhead/vue';
import { Search, X } from 'lucide-vue-next';
import { api } from '@/services/api';
import { formatDate } from '@/utils/date';
import { thumbUrl, useOriginal } from '@/utils/thumb';
import { useSiteStore } from '@/stores/siteStore';
import type { StorySummary } from '@/types/content';

const siteStore = useSiteStore();

useSeoMeta({
  title: () => `SSRP — ${siteStore.content.brand.name}`,
  description: () => `Cerita screenshot roleplay ${siteStore.content.brand.name} di Vice Side Roleplay.`,
});

const items = ref<StorySummary[]>([]);
const loading = ref(true);
const errorMessage = ref('');
const search = ref('');
const selectedYear = ref('ALL');

const years = computed(() => {
  const ys = new Set<string>();
  for (const s of items.value) {
    const y = s.story_date?.slice(0, 4);
    if (y && /^\d{4}$/.test(y)) ys.add(y);
  }
  return Array.from(ys).sort((a, b) => b.localeCompare(a));
});

const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase();
  return items.value.filter((story) => {
    if (selectedYear.value !== 'ALL' && !story.story_date.startsWith(selectedYear.value)) {
      return false;
    }
    if (q) {
      const hay = `${story.title} ${story.participants}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
});

onMounted(async () => {
  try {
    items.value = (await api.getStories(siteStore.hasRecentMutation())).items;
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Gagal memuat cerita.';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <main class="max-w-7xl w-full mx-auto px-6 lg:px-10 py-14">
    <div class="border-b border-white/10 pb-8">
      <p class="text-gold text-[10px] tracking-[.35em] uppercase">Screenshot Roleplay</p>
      <h1 class="font-heading text-5xl sm:text-7xl font-bold uppercase mt-2">
        OUR <span class="text-gold">STORIES.</span>
      </h1>
    </div>

    <div v-if="!loading && items.length" class="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="relative flex-1 max-w-md">
        <Search class="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          v-model="search"
          type="search"
          aria-label="Cari cerita SSRP"
          placeholder="Cari judul episode atau nama partisipan..."
          class="w-full bg-surface border border-white/15 focus:border-gold pl-10 pr-9 py-2.5 text-sm text-cream outline-none transition"
        />
        <button
          v-if="search"
          type="button"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/45 hover:text-gold cursor-pointer"
          aria-label="Hapus pencarian"
          @click="search = ''"
        >
          <X class="w-4 h-4" />
        </button>
      </div>

      <div v-if="years.length > 1" class="flex flex-wrap gap-2" role="group" aria-label="Filter tahun">
        <button
          v-for="y in ['ALL', ...years]"
          :key="y"
          type="button"
          :class="[
            'border px-3.5 py-2 text-[10px] tracking-[.2em] uppercase transition cursor-pointer',
            selectedYear === y ? 'bg-gold text-dark border-gold font-bold' : 'border-white/15 text-white/65 hover:border-gold',
          ]"
          @click="selectedYear = y"
        >
          {{ y === 'ALL' ? 'Semua' : y }}
        </button>
      </div>
    </div>

    <p v-if="loading" class="mt-12 text-center text-sm text-white/50">Memuat cerita...</p>
    <p v-else-if="errorMessage" role="alert" class="mt-8 text-sm text-red-400">{{ errorMessage }}</p>
    <p v-else-if="!items.length" class="mt-12 text-center text-sm text-white/50">Belum ada cerita.</p>
    <p v-else-if="!filteredItems.length" class="mt-12 text-center text-sm text-white/50">
      Tidak ada cerita yang cocok dengan pencarian Anda.
    </p>

    <ul v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
      <li v-for="story in filteredItems" :key="story.id">
        <RouterLink
          :to="`/ssrp/${story.id}`"
          class="group block h-full border border-white/10 hover:border-gold/60 transition"
        >
          <img
            :src="thumbUrl(story.cover_url)"
            @error="useOriginal($event, story.cover_url)"
            alt=""
            loading="lazy"
            class="w-full aspect-video object-cover group-hover:opacity-85 transition"
          />
          <span class="block p-4">
            <span class="block font-heading text-2xl uppercase text-cream group-hover:text-gold">
              {{ story.title }}
            </span>
            <span class="block text-[10px] tracking-wider uppercase text-white/45 mt-1">
              {{ [formatDate(story.story_date), `${story.panel_count} panel`].filter(Boolean).join(' · ') }}
            </span>
            <span v-if="story.participants" class="block text-xs text-white/55 mt-2">{{ story.participants }}</span>
          </span>
        </RouterLink>
      </li>
    </ul>
  </main>
</template>
