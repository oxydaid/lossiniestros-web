<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useSeoMeta } from '@unhead/vue';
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

    <p v-if="loading" class="mt-12 text-center text-sm text-white/50">Memuat cerita...</p>
    <p v-else-if="errorMessage" role="alert" class="mt-8 text-sm text-red-400">{{ errorMessage }}</p>
    <p v-else-if="!items.length" class="mt-12 text-center text-sm text-white/50">Belum ada cerita.</p>

    <ul class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
      <li v-for="story in items" :key="story.id">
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
