<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useSeoMeta } from '@unhead/vue';
import { ChevronLeft, ChevronRight } from 'lucide-vue-next';
import { api } from '@/services/api';
import { formatDate } from '@/utils/date';
import { thumbUrl, useOriginal } from '@/utils/thumb';
import { useSiteStore } from '@/stores/siteStore';
import UiDialog from '@/components/ui/UiDialog.vue';
import type { GalleryItem } from '@/types/content';

const siteStore = useSiteStore();

useSeoMeta({
  title: () => `Galeri — ${siteStore.content.brand.name}`,
  description: () => `Foto aktivitas dan momen ${siteStore.content.brand.name} di Vice Side Roleplay.`,
});

const items = ref<GalleryItem[]>([]);
const categories = ref<string[]>([]);
const category = ref('');
const page = ref(1);
const totalPages = ref(1);
const loading = ref(true);
const errorMessage = ref('');
const selected = ref<GalleryItem | null>(null);
let requestSeq = 0;

const selectedIndex = computed(() =>
  selected.value ? items.value.findIndex((i) => i.id === selected.value!.id) : -1
);
const canPrev = computed(() => selectedIndex.value > 0);
const canNext = computed(() => selectedIndex.value >= 0 && selectedIndex.value < items.value.length - 1);

function showPrev() {
  if (canPrev.value) selected.value = items.value[selectedIndex.value - 1];
}

function showNext() {
  if (canNext.value) selected.value = items.value[selectedIndex.value + 1];
}

function handleKeydown(e: KeyboardEvent) {
  if (!selected.value) return;
  if (e.key === 'ArrowLeft') showPrev();
  else if (e.key === 'ArrowRight') showNext();
}

onMounted(() => window.addEventListener('keydown', handleKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown));

async function load(nextPage = 1) {
  const seq = ++requestSeq;
  loading.value = true;
  errorMessage.value = '';
  try {
    const res = await api.getGallery({
      category: category.value,
      page: nextPage,
      fresh: siteStore.hasRecentMutation(),
    });
    if (seq !== requestSeq) return;
    items.value = nextPage === 1 ? res.items : [...items.value, ...res.items];
    categories.value = res.categories;
    page.value = res.page;
    totalPages.value = res.totalPages;
  } catch (err) {
    if (seq !== requestSeq) return;
    errorMessage.value = err instanceof Error ? err.message : 'Gagal memuat galeri.';
  } finally {
    if (seq === requestSeq) loading.value = false;
  }
}

function selectCategory(value: string) {
  category.value = value;
  items.value = [];
  load();
}

onMounted(() => load());
</script>

<template>
  <main class="max-w-7xl w-full mx-auto px-6 lg:px-10 py-14">
    <div class="border-b border-white/10 pb-8">
      <p class="text-gold text-[10px] tracking-[.35em] uppercase">Cartel Archive</p>
      <h1 class="font-heading text-5xl sm:text-7xl font-bold uppercase mt-2">
        OUR <span class="text-gold">GALLERY.</span>
      </h1>
    </div>

    <div v-if="categories.length" class="flex flex-wrap gap-2 mt-8" role="group" aria-label="Filter kategori">
      <button
        v-for="c in ['', ...categories]"
        :key="c"
        type="button"
        :aria-pressed="category === c"
        :class="[
          'border px-4 py-2 text-[10px] tracking-[.2em] uppercase transition cursor-pointer',
          category === c ? 'bg-gold text-dark border-gold font-bold' : 'border-white/15 text-white/65 hover:border-gold',
        ]"
        @click="selectCategory(c)"
      >
        {{ c || 'Semua' }}
      </button>
    </div>

    <p v-if="errorMessage" role="alert" class="mt-8 text-sm text-red-400">{{ errorMessage }}</p>
    <p v-else-if="!loading && !items.length" class="mt-12 text-center text-sm text-white/50">
      Belum ada foto.
    </p>

    <ul class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-8">
      <li v-for="item in items" :key="item.id">
        <button
          type="button"
          class="group block w-full text-left border border-white/10 hover:border-gold/60 transition cursor-pointer"
          @click="selected = item"
        >
          <img
            :src="thumbUrl(item.image_url)"
            @error="useOriginal($event, item.image_url)"
            :alt="item.title"
            loading="lazy"
            class="w-full aspect-[4/3] object-cover group-hover:opacity-85 transition"
          />
          <span class="block px-3 py-2.5">
            <span class="block text-sm text-cream truncate">{{ item.title }}</span>
            <span class="block text-[10px] tracking-wider uppercase text-white/45 mt-0.5 truncate">
              {{ [item.category, formatDate(item.taken_at)].filter(Boolean).join(' · ') }}
            </span>
          </span>
        </button>
      </li>
    </ul>

    <p v-if="loading" class="mt-8 text-center text-sm text-white/50">Memuat foto...</p>
    <div v-else-if="page < totalPages" class="mt-10 text-center">
      <button
        type="button"
        class="border border-gold/60 px-6 py-3 text-[11px] tracking-[.2em] uppercase text-gold hover:bg-gold hover:text-dark transition cursor-pointer"
        @click="load(page + 1)"
      >
        Muat Lebih Banyak
      </button>
    </div>

    <UiDialog
      :open="selected !== null"
      :title="selected?.title"
      :description="selected ? [selected.category, formatDate(selected.taken_at)].filter(Boolean).join(' · ') : ''"
      max-width-class="max-w-5xl"
      @update:open="(v) => { if (!v) selected = null; }"
    >
      <div v-if="selected" class="relative group">
        <img
          :src="selected.image_url"
          :alt="selected.title"
          class="w-full max-h-[75vh] object-contain"
        />

        <div class="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            :disabled="!canPrev"
            class="inline-flex items-center gap-1.5 border border-white/15 hover:border-gold disabled:opacity-30 disabled:pointer-events-none px-4 py-2 text-[11px] uppercase tracking-[.18em] text-cream hover:text-gold transition cursor-pointer"
            @click="showPrev"
          >
            <ChevronLeft class="w-4 h-4" aria-hidden="true" />
            <span>Sebelumnya</span>
          </button>

          <span class="text-[11px] uppercase tracking-widest text-white/45">
            {{ selectedIndex + 1 }} / {{ items.length }}
          </span>

          <button
            type="button"
            :disabled="!canNext"
            class="inline-flex items-center gap-1.5 border border-white/15 hover:border-gold disabled:opacity-30 disabled:pointer-events-none px-4 py-2 text-[11px] uppercase tracking-[.18em] text-cream hover:text-gold transition cursor-pointer"
            @click="showNext"
          >
            <span>Berikutnya</span>
            <ChevronRight class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </UiDialog>
  </main>
</template>
