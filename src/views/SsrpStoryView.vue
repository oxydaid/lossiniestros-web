<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';
import { ArrowLeft, ArrowRight, Share2 } from 'lucide-vue-next';
import { api } from '@/services/api';
import { formatDate } from '@/utils/date';
import { useSiteStore } from '@/stores/siteStore';
import { useToastStore } from '@/stores/toastStore';
import { parseChatlog, type ChatKind } from '@/utils/chatlog';
import { renderSafeMarkdown } from '@/utils/markdown';
import type { Story, StorySummary } from '@/types/content';

const route = useRoute();
const siteStore = useSiteStore();
const toast = useToastStore();
const story = ref<Story | null>(null);
const allStories = ref<StorySummary[]>([]);
const loading = ref(true);
const errorMessage = ref('');
const narrativeHtml = computed(() =>
  story.value?.narrative ? renderSafeMarkdown(story.value.narrative) : ''
);

const currentIdx = computed(() => {
  if (!story.value) return -1;
  return allStories.value.findIndex((s) => s.id === story.value!.id);
});
// allStories is sorted newest -> oldest, so index + 1 is older (previous chapter) and index - 1 is newer (next chapter)
const prevStory = computed(() =>
  currentIdx.value >= 0 && currentIdx.value < allStories.value.length - 1
    ? allStories.value[currentIdx.value + 1]
    : null
);
const nextStory = computed(() =>
  currentIdx.value > 0 ? allStories.value[currentIdx.value - 1] : null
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

async function loadStory(idParam: unknown) {
  const id = Number(idParam);
  loading.value = true;
  errorMessage.value = '';
  try {
    const fresh = siteStore.hasRecentMutation();
    const [loadedStory, listRes] = await Promise.all([
      api.getStory(id, fresh),
      allStories.value.length ? Promise.resolve({ items: allStories.value }) : api.getStories(fresh).catch(() => ({ items: [] })),
    ]);
    story.value = loadedStory;
    allStories.value = listRes.items;
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Gagal memuat cerita.';
  } finally {
    loading.value = false;
  }
}

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(window.location.href);
    toast.success('Link cerita disalin! Siap dibagikan ke Discord.');
  } catch {
    toast.error('Tidak dapat menyalin link dari browser ini.');
  }
}

onMounted(() => loadStory(route.params.id));
watch(
  () => route.params.id,
  (nextId, prevId) => {
    if (nextId && nextId !== prevId) loadStory(nextId);
  }
);
</script>

<template>
  <main class="max-w-3xl w-full mx-auto px-4 sm:px-6 py-12">
    <div class="flex items-center justify-between gap-3">
      <RouterLink
        to="/ssrp"
        class="inline-flex items-center gap-2 text-[11px] uppercase tracking-[.2em] text-white/50 hover:text-gold transition"
      >
        <ArrowLeft class="w-3.5 h-3.5" aria-hidden="true" />
        Semua cerita
      </RouterLink>

      <button
        v-if="story"
        type="button"
        class="inline-flex items-center gap-2 border border-white/15 hover:border-gold px-3.5 py-1.5 text-[10px] uppercase tracking-[.18em] text-white/70 hover:text-gold transition cursor-pointer"
        @click="copyShareLink"
      >
        <Share2 class="w-3.5 h-3.5" aria-hidden="true" />
        <span>Salin Link</span>
      </button>
    </div>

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

      <!-- Prev / Next Story Navigation -->
      <nav
        v-if="prevStory || nextStory"
        aria-label="Navigasi Episode SSRP"
        class="mt-12 pt-8 border-t border-white/10 grid sm:grid-cols-2 gap-4"
      >
        <RouterLink
          v-if="prevStory"
          :to="`/ssrp/${prevStory.id}`"
          class="group border border-white/10 hover:border-gold/60 bg-surface p-4 transition text-left"
        >
          <span class="inline-flex items-center gap-1.5 text-[10px] tracking-[.2em] uppercase text-white/45 group-hover:text-gold">
            <ArrowLeft class="w-3 h-3" aria-hidden="true" />
            <span>Cerita Sebelumnya</span>
          </span>
          <span class="block font-heading text-xl uppercase text-cream group-hover:text-gold mt-1 truncate">
            {{ prevStory.title }}
          </span>
        </RouterLink>
        <div v-else class="hidden sm:block" />

        <RouterLink
          v-if="nextStory"
          :to="`/ssrp/${nextStory.id}`"
          class="group border border-white/10 hover:border-gold/60 bg-surface p-4 transition text-right"
        >
          <span class="inline-flex items-center justify-end gap-1.5 text-[10px] tracking-[.2em] uppercase text-white/45 group-hover:text-gold">
            <span>Cerita Berikutnya</span>
            <ArrowRight class="w-3 h-3" aria-hidden="true" />
          </span>
          <span class="block font-heading text-xl uppercase text-cream group-hover:text-gold mt-1 truncate">
            {{ nextStory.title }}
          </span>
        </RouterLink>
      </nav>
    </article>
  </main>
</template>
