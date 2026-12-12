<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';
import { ChevronLeft, ChevronRight, Layers, Search, Shield, Users, X } from 'lucide-vue-next';
import { api } from '@/services/api';
import { useSiteStore } from '@/stores/siteStore';
import MemberDetailModal from '@/components/members/MemberDetailModal.vue';
import UiSelect, { type SelectOption } from '@/components/ui/UiSelect.vue';
import type { Member } from '@/types/content';

const route = useRoute();
const siteStore = useSiteStore();
const seo = computed(() => siteStore.content.seo);

function resolveAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = (
    seo.value.canonicalBaseUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://lossiniestros.vercel.app')
  ).replace(/\/+$/, '');
  return `${base}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
}

useSeoMeta({
  title: () => `Daftar Anggota — ${siteStore.content.brand.name}`,
  description: () =>
    `Daftar lengkap anggota, divisi, jabatan, dan biografi karakter In-Game ${siteStore.content.brand.name} di Vice Side Roleplay.`,
  robots: () => (seo.value.robotsIndex ? 'index, follow' : 'noindex, nofollow'),
  ogTitle: () => `Members Roster — ${siteStore.content.brand.name}`,
  ogDescription: () =>
    `Telusuri seluruh struktur dan anggota ${siteStore.content.brand.name}.`,
  ogSiteName: () => seo.value.ogSiteName || siteStore.content.brand.name,
  ogImage: () => resolveAbsoluteUrl(seo.value.ogImageUrl || siteStore.content.hero.bgImageUrl),
  twitterCard: () => seo.value.twitterCard || 'summary_large_image',
});

const members = ref<Member[]>([]);
const divisions = ref<string[]>([]);
const total = ref(0);
const page = ref(1);
const totalPages = ref(1);
const limit = 8;

const search = ref('');
const selectedDivision = ref(
  typeof route.query.division === 'string' && route.query.division.trim()
    ? route.query.division.trim()
    : 'ALL'
);
const selectedStatus = ref('ALL');
const loading = ref(true);
const errorMessage = ref('');
const selectedMember = ref<Member | null>(null);

let debounceTimer: ReturnType<typeof setTimeout> | undefined;

let requestSeq = 0;

async function fetchMembers() {
  const seq = ++requestSeq;
  loading.value = true;
  errorMessage.value = '';
  try {
    const res = await api.getMembers({
      search: search.value,
      division: selectedDivision.value,
      status: selectedStatus.value,
      fresh: siteStore.hasRecentMutation(),
      page: page.value,
      limit,
    });
    if (seq !== requestSeq) return;
    members.value = res.items;
    total.value = res.total;
    totalPages.value = res.totalPages;
    divisions.value = res.divisions;
  } catch (err) {
    if (seq !== requestSeq) return;
    errorMessage.value = err instanceof Error ? err.message : 'Gagal memuat daftar anggota.';
  } finally {
    if (seq === requestSeq) loading.value = false;
  }
}

watch(search, () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    page.value = 1;
    fetchMembers();
  }, 300);
});

watch([selectedDivision, selectedStatus], () => {
  page.value = 1;
  fetchMembers();
});

function goToPage(target: number) {
  if (target < 1 || target > totalPages.value || target === page.value) return;
  page.value = target;
  fetchMembers();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetFilters() {
  search.value = '';
  selectedDivision.value = 'ALL';
  selectedStatus.value = 'ALL';
  page.value = 1;
  fetchMembers();
}

const divisionOptions = computed<SelectOption[]>(() => [
  { value: 'ALL', label: 'Semua Divisi' },
  ...divisions.value.map((d) => ({ value: d, label: d })),
]);

const statusOptions: SelectOption[] = [
  { value: 'ALL', label: 'Semua Status' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Retired', label: 'Retired' },
];

const pageNumbers = computed(() => {
  const nums: number[] = [];
  const start = Math.max(1, page.value - 2);
  const end = Math.min(totalPages.value, page.value + 2);
  for (let i = start; i <= end; i++) nums.push(i);
  return nums;
});

onMounted(fetchMembers);
</script>

<template>
  <main class="flex-1 py-16 sm:py-24 px-6 lg:px-10 bg-dark">
    <div class="max-w-7xl mx-auto">
      <!-- Page Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-white/10">
        <div>
          <p class="text-gold text-[10px] tracking-[.35em] uppercase mb-4 flex items-center gap-2">
            <Users class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cartel Roster &amp; Hierarchy</span>
          </p>
          <h1 class="font-heading text-5xl sm:text-7xl font-black uppercase leading-none">
            ALL <span class="text-gold">MEMBERS.</span>
          </h1>
        </div>

        <div class="flex flex-col md:items-end gap-4">
          <p class="text-white/55 text-sm leading-7 max-w-md md:text-right">
            Daftar lengkap personel {{ siteStore.content.brand.name }}. Klik kartu anggota untuk membaca
            jabatan, divisi, dan biografi karakter In-Game.
          </p>
          <RouterLink
            to="/structure"
            class="inline-flex items-center gap-2 border border-gold/60 px-5 py-2.5 text-[10px] tracking-[.2em] uppercase text-gold hover:bg-gold hover:text-dark transition w-fit"
          >
            <Layers class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lihat Divisi &amp; Jabatan</span>
          </RouterLink>
        </div>
      </div>

      <!-- Search & Filter Toolbar -->
      <section aria-label="Pencarian dan filter anggota" class="py-8 grid sm:grid-cols-12 gap-4">
        <div class="sm:col-span-6 relative">
          <label for="member-search" class="sr-only">Cari nama IC, jabatan, atau divisi</label>
          <Search
            class="w-4 h-4 text-white/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="member-search"
            v-model="search"
            type="search"
            placeholder="Cari nama IC, jabatan, atau divisi..."
            class="w-full bg-surface border border-white/10 focus:border-gold pl-11 pr-10 py-3.5 text-sm text-cream placeholder:text-white/35 transition"
          />
          <button
            v-if="search"
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-gold p-1 cursor-pointer"
            aria-label="Hapus kata kunci pencarian"
            @click="search = ''"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="sm:col-span-3">
          <label for="division-filter" class="sr-only">Filter divisi</label>
          <UiSelect
            id="division-filter"
            v-model="selectedDivision"
            :options="divisionOptions"
            placeholder="Semua Divisi"
            class="h-[50px] rounded-none bg-surface border-white/10"
          />
        </div>

        <div class="sm:col-span-3">
          <label for="status-filter" class="sr-only">Filter status</label>
          <UiSelect
            id="status-filter"
            v-model="selectedStatus"
            :options="statusOptions"
            placeholder="Semua Status"
            class="h-[50px] rounded-none bg-surface border-white/10"
          />
        </div>
      </section>

      <!-- Live Result Counter -->
      <div class="flex items-center justify-between text-xs text-white/45 mb-6" aria-live="polite">
        <p>
          Menampilkan <span class="text-gold font-semibold">{{ members.length }}</span> dari
          <span class="text-cream font-semibold">{{ total }}</span> anggota
        </p>

        <button
          v-if="search || selectedDivision !== 'ALL' || selectedStatus !== 'ALL'"
          type="button"
          class="text-gold hover:underline cursor-pointer"
          @click="resetFilters"
        >
          Reset Filter
        </button>
      </div>

      <!-- Error State -->
      <div
        v-if="errorMessage"
        role="alert"
        class="bg-red-950/50 border border-red-500/40 p-6 text-sm text-red-200 mb-8"
      >
        {{ errorMessage }}
      </div>

      <!-- Skeleton Loading Grid (Prevents CLS) -->
      <div v-if="loading" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        <div v-for="n in 8" :key="n" class="animate-pulse">
          <div class="aspect-[3/4] bg-surface border border-white/5" />
          <div class="h-4 bg-surface mt-3 w-2/3" />
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="members.length === 0"
        class="bg-surface border border-white/10 p-12 text-center"
      >
        <p class="font-heading text-3xl uppercase text-gold">Tidak Ada Anggota Ditemukan</p>
        <p class="text-sm text-white/50 mt-2">
          Coba ubah kata kunci pencarian atau filter divisi/status.
        </p>
        <button
          type="button"
          class="mt-6 border border-gold/60 px-6 py-2.5 text-xs uppercase tracking-widest text-gold hover:bg-gold hover:text-dark transition cursor-pointer"
          @click="resetFilters"
        >
          Tampilkan Semua
        </button>
      </div>

      <!-- Members Grid -->
      <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        <article v-for="member in members" :key="member.id" class="group">
          <button
            type="button"
            class="w-full text-left cursor-pointer focus-visible:outline-gold"
            :aria-label="`Buka profil ${member.ic_name} — ${member.rank}`"
            @click="selectedMember = member"
          >
            <div
              class="aspect-[3/4] bg-surface relative overflow-hidden border border-white/10 group-hover:border-gold/60 transition"
            >
              <img
                :src="member.avatar_url"
                :alt="`Foto karakter ${member.ic_name}`"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition duration-700"
              />
              <div class="absolute inset-0 image-overlay" />

              <div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <span
                  v-if="member.is_high_command"
                  class="inline-flex items-center gap-1 bg-gold text-dark px-2 py-0.5 text-[8px] sm:text-[9px] font-bold tracking-[.15em] uppercase"
                >
                  <Shield class="w-2.5 h-2.5" aria-hidden="true" />
                  HC
                </span>
                <span v-else />

                <span
                  :class="[
                    'px-2 py-0.5 text-[8px] sm:text-[9px] tracking-[.15em] uppercase border backdrop-blur-sm',
                    member.status === 'Active'
                      ? 'border-emerald-400/40 bg-emerald-950/60 text-emerald-300'
                      : member.status === 'Inactive'
                        ? 'border-amber-400/40 bg-amber-950/60 text-amber-300'
                        : 'border-white/25 bg-black/50 text-white/60',
                  ]"
                >
                  {{ member.status }}
                </span>
              </div>

              <div class="absolute bottom-4 left-4 right-4">
                <p class="text-[8px] sm:text-[9px] tracking-[.2em] text-gold uppercase truncate">
                  {{ member.division }}
                </p>
                <h2 class="font-heading text-xl sm:text-2xl font-bold uppercase text-cream mt-0.5 truncate">
                  {{ member.ic_name }}
                </h2>
                <p class="text-[11px] text-white/65 truncate">{{ member.rank }}</p>
              </div>
            </div>
          </button>
        </article>
      </div>

      <!-- Pagination -->
      <nav
        v-if="totalPages > 1"
        aria-label="Pagination daftar anggota"
        class="mt-12 pt-8 border-t border-white/10 flex items-center justify-center gap-2"
      >
        <button
          type="button"
          :disabled="page <= 1"
          class="inline-flex items-center gap-1 px-3.5 py-2 border border-white/15 text-xs uppercase tracking-wider text-cream hover:border-gold hover:text-gold disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
          aria-label="Halaman sebelumnya"
          @click="goToPage(page - 1)"
        >
          <ChevronLeft class="w-4 h-4" aria-hidden="true" />
          <span class="hidden sm:inline">Prev</span>
        </button>

        <button
          v-for="num in pageNumbers"
          :key="num"
          type="button"
          :aria-current="num === page ? 'page' : undefined"
          :class="[
            'min-w-9 px-3 py-2 border text-xs font-semibold transition cursor-pointer',
            num === page
              ? 'bg-gold border-gold text-dark'
              : 'border-white/15 text-white/70 hover:border-gold hover:text-gold',
          ]"
          @click="goToPage(num)"
        >
          {{ num }}
        </button>

        <button
          type="button"
          :disabled="page >= totalPages"
          class="inline-flex items-center gap-1 px-3.5 py-2 border border-white/15 text-xs uppercase tracking-wider text-cream hover:border-gold hover:text-gold disabled:opacity-35 disabled:pointer-events-none transition cursor-pointer"
          aria-label="Halaman berikutnya"
          @click="goToPage(page + 1)"
        >
          <span class="hidden sm:inline">Next</span>
          <ChevronRight class="w-4 h-4" aria-hidden="true" />
        </button>
      </nav>
    </div>

    <MemberDetailModal
      :member="selectedMember"
      :open="Boolean(selectedMember)"
      @close="selectedMember = null"
    />
  </main>
</template>
