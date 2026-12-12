<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';
import { ArrowLeft } from 'lucide-vue-next';
import { api } from '@/services/api';
import { formatDate } from '@/utils/date';
import { useSiteStore } from '@/stores/siteStore';
import { parseChatlog, type ChatKind } from '@/utils/chatlog';
import { renderSafeMarkdown } from '@/utils/markdown';
import type { Story } from '@/types/content';

const route = useRoute();
const siteStore = useSiteStore();
const story = ref<Story | null>(null);
const loading = ref(true);
const errorMessage = ref('');
const narrativeHtml = computed(() =>
  story.value?.narrative ? renderSafeMarkdown(story.value.narrative) : ''
);

const lineClass: Record<ChatKind, string> = {
  me: 'text-[#c2a2da]',
  do: 'text-[#9ccc65]',
  ooc: 'text-white/40',
  say: 'text-cream',
};

useSeoMeta({
  title: () => `${story.value?.title ?? 'SSRP'} — ${siteStore.content.brand.name}`,
});

onMounted(async () => {
  try {
    story.value = await api.getStory(Number(route.params.id), siteStore.hasRecentMutation());
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Gagal memuat cerita.';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <main class="max-w-3xl w-full mx-auto px-4 sm:px-6 py-12">
    <RouterLink
      to="/ssrp"
      class="inline-flex items-center gap-2 text-[11px] uppercase tracking-[.2em] text-white/50 hover:text-gold transition"
    >
      <ArrowLeft class="w-3.5 h-3.5" aria-hidden="true" />
      Semua cerita
    </RouterLink>

    <p v-if="loading" class="mt-12 text-center text-sm text-white/50">Memuat cerita...</p>
    <p v-else-if="errorMessage" role="alert" class="mt-8 text-sm text-red-400">{{ errorMessage }}</p>

    <article v-else-if="story" class="mt-6">
      <h1 class="font-heading text-4xl sm:text-6xl font-bold uppercase text-gold">{{ story.title }}</h1>
      <p class="text-xs text-white/50 mt-2">
        {{ [formatDate(story.story_date), story.participants].filter(Boolean).join(' · ') }}
      </p>

      <div
        v-if="narrativeHtml"
        class="mt-6 prose prose-sm sm:prose-base prose-invert prose-cartel max-w-none leading-relaxed"
        v-html="narrativeHtml"
      />

      <figure v-for="(panel, index) in story.panels" :key="index" class="mt-8 border border-white/10 bg-surface">
        <img
          :src="panel.image_url"
          :alt="`${story.title}, panel ${index + 1}`"
          :loading="index ? 'lazy' : 'eager'"
          class="w-full h-auto"
        />
        <figcaption v-if="panel.text" class="px-4 py-3.5 space-y-1 text-sm leading-relaxed break-words">
          <p v-for="(line, i) in parseChatlog(panel.text)" :key="i" :class="lineClass[line.kind]">
            {{ line.text }}
          </p>
        </figcaption>
      </figure>
    </article>
  </main>
</template>
