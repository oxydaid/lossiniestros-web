<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useHead, useSeoMeta } from '@unhead/vue';
import { ArrowRight, Award, Layers, RefreshCw, Shield, Users } from 'lucide-vue-next';
import { useOrgStore } from '@/stores/orgStore';
import { useSiteStore } from '@/stores/siteStore';

const orgStore = useOrgStore();
const siteStore = useSiteStore();

const seo = computed(() => siteStore.content.seo);
const brand = computed(() => siteStore.content.brand);

function resolveAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = (
    seo.value.canonicalBaseUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://lossiniestros.vercel.app')
  ).replace(/\/+$/, '');
  return `${base}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
}

const canonicalUrl = computed(
  () => (seo.value.canonicalBaseUrl || 'https://lossiniestros.vercel.app').replace(/\/+$/, '') + '/structure'
);

useSeoMeta({
  title: () => `Divisi & Jabatan — ${brand.value.name}`,
  description: () =>
    `Struktur komando, pembagian divisi operasional, serta hierarki jabatan resmi ${brand.value.name} di Vice Side Roleplay.`,
  robots: () => (seo.value.robotsIndex ? 'index, follow' : 'noindex, nofollow'),
  ogTitle: () => `Divisi & Jabatan — ${brand.value.name}`,
  ogDescription: () =>
    `Pelajari peran tiap divisi dan jenjang jabatan di dalam struktur organisasi ${brand.value.name}.`,
  ogSiteName: () => seo.value.ogSiteName || brand.value.name,
  ogUrl: () => canonicalUrl.value,
  ogImage: () => resolveAbsoluteUrl(seo.value.ogImageUrl || siteStore.content.hero.bgImageUrl),
  twitterCard: () => seo.value.twitterCard || 'summary_large_image',
});

useHead({
  link: [{ rel: 'canonical', href: () => canonicalUrl.value }],
});

const errorMessage = ref('');
const loading = computed(() => orgStore.loading && !orgStore.loaded);
const divisions = computed(() =>
  [...orgStore.divisions].sort((a, b) => a.display_order - b.display_order || a.id - b.id)
);
const ranks = computed(() =>
  [...orgStore.ranks].sort((a, b) => a.hierarchy_level - b.hierarchy_level || a.id - b.id)
);

async function loadStructure(force = false) {
  errorMessage.value = '';
  try {
    await orgStore.ensureLoaded(force);
  } catch (err) {
    errorMessage.value =
      err instanceof Error ? err.message : 'Gagal memuat data divisi dan jabatan.';
  }
}

onMounted(() => {
  loadStructure(siteStore.hasRecentMutation());
});
</script>

<template>
  <main class="flex-1 py-16 sm:py-24 px-6 lg:px-10 bg-dark">
    <div class="max-w-7xl mx-auto">
      <!-- Page Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-white/10">
        <div>
          <p class="text-gold text-[10px] tracking-[.35em] uppercase mb-4 flex items-center gap-2">
            <Shield class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Organization &amp; Chain of Command</span>
          </p>
          <h1 class="font-heading text-5xl sm:text-7xl font-black uppercase leading-none">
            DIVISIONS &amp; <span class="text-gold">RANKS.</span>
          </h1>
        </div>

        <div class="flex flex-col md:items-end gap-4">
          <p class="text-white/55 text-sm leading-7 max-w-md md:text-right">
            Panduan resmi pembagian divisi operasional serta hierarki kepangkatan di dalam
            {{ brand.name }}.
          </p>
          <RouterLink
            to="/members"
            class="inline-flex items-center gap-2 border border-gold/60 px-5 py-2.5 text-[10px] tracking-[.2em] uppercase text-gold hover:bg-gold hover:text-dark transition w-fit"
          >
            <Users class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lihat Daftar Anggota</span>
          </RouterLink>
        </div>
      </div>

      <!-- Error State -->
      <div
        v-if="errorMessage"
        role="alert"
        class="mt-8 bg-red-950/50 border border-red-500/40 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <p class="text-sm text-red-200">{{ errorMessage }}</p>
        <button
          type="button"
          class="inline-flex items-center gap-2 border border-red-400/50 px-4 py-2 text-xs uppercase tracking-wider text-red-100 hover:bg-red-500/20 transition cursor-pointer w-fit"
          @click="loadStructure(true)"
        >
          <RefreshCw class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Coba Lagi</span>
        </button>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading" class="py-12 space-y-16">
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div
            v-for="n in 6"
            :key="`div-skel-${n}`"
            class="h-44 bg-surface border border-white/5 animate-pulse p-6"
          />
        </div>
        <div class="space-y-4">
          <div
            v-for="n in 5"
            :key="`rank-skel-${n}`"
            class="h-24 bg-surface border border-white/5 animate-pulse"
          />
        </div>
      </div>

      <template v-else-if="!errorMessage">
        <!-- SECTION 1: DIVISIONS -->
        <section aria-labelledby="divisions-heading" class="py-14 sm:py-16 border-b border-white/10">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p class="text-gold text-[10px] tracking-[.35em] uppercase mb-3 flex items-center gap-2">
                <Layers class="w-3.5 h-3.5" aria-hidden="true" />
                <span>01 / Operational Units</span>
              </p>
              <h2 id="divisions-heading" class="font-heading text-4xl sm:text-5xl font-bold uppercase leading-none">
                DIVISI <span class="text-gold">ORGANISASI</span>
              </h2>
            </div>

            <p class="text-xs text-white/45 tracking-wider uppercase">
              Total {{ divisions.length }} Divisi Aktif
            </p>
          </div>

          <div
            v-if="divisions.length === 0"
            class="bg-surface border border-white/10 p-10 text-center text-sm text-white/50"
          >
            Belum ada data divisi yang dipublikasikan.
          </div>

          <div v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <article
              v-for="(division, idx) in divisions"
              :key="division.id"
              class="group bg-surface border border-white/10 hover:border-gold/50 transition p-6 sm:p-7 flex flex-col justify-between gap-6"
            >
              <div>
                <div class="flex items-center justify-between gap-3 mb-5">
                  <span class="px-2 py-0.5 bg-dark border border-gold/30 text-[10px] tracking-[.2em] text-gold font-semibold">
                    {{ String(idx + 1).padStart(2, '0') }}
                  </span>
                  <Layers class="w-4 h-4 text-gold/60 group-hover:text-gold transition" aria-hidden="true" />
                </div>

                <h3 class="font-heading text-2xl sm:text-3xl font-bold uppercase text-cream group-hover:text-gold transition">
                  {{ division.name }}
                </h3>

                <p class="text-sm text-white/65 leading-7 mt-3">
                  {{ division.description || 'Unit operasional dalam struktur organisasi.' }}
                </p>
              </div>

              <div class="pt-4 border-t border-white/5">
                <RouterLink
                  :to="{ path: '/members', query: { division: division.name } }"
                  class="inline-flex items-center gap-2 text-[10px] tracking-[.22em] uppercase text-gold/85 hover:text-gold transition"
                >
                  <span>Lihat Anggota Divisi</span>
                  <ArrowRight class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </RouterLink>
              </div>
            </article>
          </div>
        </section>

        <!-- SECTION 2: RANKS / HIERARCHY -->
        <section aria-labelledby="ranks-heading" class="py-14 sm:py-16">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p class="text-gold text-[10px] tracking-[.35em] uppercase mb-3 flex items-center gap-2">
                <Award class="w-3.5 h-3.5" aria-hidden="true" />
                <span>02 / Chain of Command</span>
              </p>
              <h2 id="ranks-heading" class="font-heading text-4xl sm:text-5xl font-bold uppercase leading-none">
                HIERARKI <span class="text-gold">JABATAN</span>
              </h2>
            </div>

            <p class="text-xs text-white/45 tracking-wider uppercase">
              Diurutkan dari otoritas tertinggi
            </p>
          </div>

          <div
            v-if="ranks.length === 0"
            class="bg-surface border border-white/10 p-10 text-center text-sm text-white/50"
          >
            Belum ada data jabatan yang dipublikasikan.
          </div>

          <ol v-else class="space-y-4">
            <li
              v-for="(rank, idx) in ranks"
              :key="rank.id"
              :class="[
                'bg-surface border transition p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-8',
                idx === 0
                  ? 'border-gold/50 bg-gradient-to-r from-gold/[0.07] to-surface'
                  : 'border-white/10 hover:border-gold/35',
              ]"
            >
              <div class="flex items-start sm:items-center gap-5">
                <div
                  :class="[
                    'shrink-0 w-16 h-16 border flex flex-col items-center justify-center',
                    idx === 0
                      ? 'border-gold bg-gold text-dark'
                      : 'border-gold/30 bg-dark text-gold',
                  ]"
                >
                  <span class="text-[8px] tracking-[.22em] uppercase opacity-80">Level</span>
                  <span class="font-heading text-2xl font-black leading-none mt-0.5">
                    {{ String(rank.hierarchy_level).padStart(2, '0') }}
                  </span>
                </div>

                <div>
                  <h3 class="font-heading text-2xl sm:text-3xl font-bold uppercase text-cream">
                    {{ rank.name }}
                  </h3>
                  <p class="text-sm text-white/65 leading-relaxed mt-1 max-w-2xl">
                    {{ rank.description || 'Jabatan resmi dalam hierarki organisasi.' }}
                  </p>
                </div>
              </div>

              <span class="shrink-0 text-[10px] tracking-[.25em] uppercase text-white/35 self-end sm:self-center">
                Tier #{{ idx + 1 }}
              </span>
            </li>
          </ol>
        </section>

        <!-- Bottom CTA -->
        <section class="mt-4 bg-surface border border-gold/25 p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p class="text-gold text-[10px] tracking-[.3em] uppercase mb-2">
              Recruitment &amp; Roster
            </p>
            <h3 class="font-heading text-3xl sm:text-4xl font-bold uppercase text-cream">
              Siap Menjadi Bagian Dari <span class="text-gold">{{ brand.name }}</span>?
            </h3>
            <p class="text-sm text-white/55 mt-2 max-w-xl">
              Pelajari persyaratan pendaftaran atau telusuri personel aktif yang bertugas di setiap divisi.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <RouterLink
              to="/members"
              class="border border-white/20 px-6 py-3 text-[11px] tracking-[.2em] uppercase text-cream hover:border-gold hover:text-gold transition"
            >
              All Members
            </RouterLink>
            <button
              type="button"
              class="bg-gold text-dark px-6 py-3 text-[11px] font-bold tracking-[.2em] uppercase hover:bg-cream transition cursor-pointer"
              @click="siteStore.openJoinModal()"
            >
              {{ brand.navJoinText }} ↗
            </button>
          </div>
        </section>
      </template>
    </div>
  </main>
</template>
