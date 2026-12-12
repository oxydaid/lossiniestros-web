<script setup lang="ts">
import { computed, ref, watch, onMounted } from 'vue';
import { Globe, RotateCcw, Save, Share2 } from 'lucide-vue-next';
import { DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import { useSiteStore } from '@/stores/siteStore';
import { useToastStore } from '@/stores/toastStore';
import ImageInput from '@/components/admin/ImageInput.vue';
import UiBadge from '@/components/ui/UiBadge.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiCard from '@/components/ui/UiCard.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiLabel from '@/components/ui/UiLabel.vue';
import UiSelect, { type SelectOption } from '@/components/ui/UiSelect.vue';
import UiSwitch from '@/components/ui/UiSwitch.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import type { SiteContent } from '@/types/content';

function clonePlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

const siteStore = useSiteStore();
const toast = useToastStore();

const seoForm = ref<SiteContent['seo']>(clonePlain(siteStore.content.seo));
const saving = ref(false);

watch(
  () => siteStore.content.seo,
  (val) => {
    seoForm.value = clonePlain(val);
  },
  { deep: true }
);

const twitterCardOptions: SelectOption[] = [
  {
    value: 'summary_large_image',
    label: 'Summary Large Image',
    description: 'Gambar besar 1200×630 di atas judul (direkomendasikan)',
  },
  {
    value: 'summary',
    label: 'Summary (Thumbnail Kecil)',
    description: 'Thumbnail kotak kecil di samping judul',
  },
];

const metaDescLength = computed(() => seoForm.value.metaDescription.trim().length);
const previewDomain = computed(() => {
  try {
    return new URL(seoForm.value.canonicalBaseUrl || 'https://lossiniestros.vercel.app').hostname;
  } catch {
    return 'lossiniestros.vercel.app';
  }
});

function resetDefaults() {
  seoForm.value = clonePlain(DEFAULT_SITE_CONTENT.seo);
  toast.show('Pengaturan SEO & Open Graph dikembalikan ke default (klik Simpan untuk menerapkan).', 'info');
}

onMounted(async () => {
  try {
    await siteStore.loadFreshContent();
  } catch {
    toast.error('Gagal memuat data terbaru. Muat ulang halaman sebelum menyimpan.');
  }
});

async function handleSave() {
  saving.value = true;
  try {
    const fullContent = clonePlain(siteStore.content);
    fullContent.seo = clonePlain(seoForm.value);
    await siteStore.saveContent(fullContent);
    toast.success('Pengaturan SEO & Open Graph berhasil disimpan.');
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan SEO.');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <form class="space-y-6 min-w-0" @submit.prevent="handleSave">
    <!-- Top Action Bar -->
    <UiCard class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden">
      <div class="min-w-0">
        <p class="text-xs font-semibold uppercase tracking-wider text-gold">
          Search Engine &amp; Social Media Sharing
        </p>
        <p class="text-xs text-white/50 mt-0.5 break-words">
          Atur meta tag Google dan preview link saat dibagikan ke Discord, WhatsApp, Facebook, &amp; X.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <UiButton variant="outline" size="sm" @click="resetDefaults">
          <RotateCcw class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Default</span>
        </UiButton>

        <UiButton type="submit" size="sm" :disabled="saving || !siteStore.contentFresh">
          <Save class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ saving ? 'Menyimpan...' : 'Simpan SEO' }}</span>
        </UiButton>
      </div>
    </UiCard>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
      <!-- Left Column: SEO & Open Graph Forms -->
      <div class="lg:col-span-7 space-y-6 min-w-0">
        <!-- SEO Card -->
        <UiCard class="p-4 sm:p-6 space-y-5 overflow-hidden">
          <div class="border-b border-white/10 pb-3 flex items-center gap-2 min-w-0">
            <Globe class="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
            <h2 class="font-heading text-xl sm:text-2xl uppercase text-gold break-words">
              Meta SEO (Google &amp; Search Engine)
            </h2>
          </div>

          <div>
            <UiLabel for="seo-site-title">Judul SEO Halaman Utama (&lt;title&gt;)</UiLabel>
            <UiInput
              id="seo-site-title"
              v-model="seoForm.siteTitle"
              type="text"
              placeholder="Los Siniestros — LST | Vice Side"
            />
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <UiLabel for="seo-meta-desc" class="mb-0">Meta Description</UiLabel>
              <span
                :class="[
                  'text-[10px]',
                  metaDescLength > 160 ? 'text-amber-400' : 'text-white/45',
                ]"
              >
                {{ metaDescLength }} / 160 karakter
              </span>
            </div>
            <UiTextarea
              id="seo-meta-desc"
              v-model="seoForm.metaDescription"
              rows="3"
              placeholder="Deskripsi singkat tentang faksi Los Siniestros..."
            />
          </div>

          <div>
            <UiLabel for="seo-keywords">Meta Keywords (pisahkan dengan koma)</UiLabel>
            <UiInput
              id="seo-keywords"
              v-model="seoForm.keywords"
              type="text"
              placeholder="Los Siniestros, LST, GTA SAMP Roleplay, Vice Side"
            />
          </div>

          <div>
            <UiLabel for="seo-canonical">Base URL Website (Canonical &amp; og:url)</UiLabel>
            <UiInput
              id="seo-canonical"
              v-model="seoForm.canonicalBaseUrl"
              type="url"
              placeholder="https://lossiniestros.vercel.app"
            />
            <p class="text-[10px] text-white/40 mt-1.5">
              Dipakai untuk membentuk URL absolut gambar Open Graph agar dibaca crawler sosial media.
            </p>
          </div>

          <div class="flex items-center justify-between gap-4 rounded-md bg-dark/50 border border-white/10 px-3.5 py-3 min-w-0">
            <div class="min-w-0">
              <p class="text-xs font-medium text-cream break-words">Izinkan Mesin Pencari Mengindeks Web</p>
              <p class="text-[11px] text-white/45 break-words">
                Aktif = <code>index, follow</code> · Nonaktif = <code>noindex, nofollow</code>
              </p>
            </div>
            <UiSwitch v-model="seoForm.robotsIndex" />
          </div>
        </UiCard>

        <!-- Open Graph Card -->
        <UiCard class="p-4 sm:p-6 space-y-5 overflow-hidden">
          <div class="border-b border-white/10 pb-3 flex items-center gap-2 min-w-0">
            <Share2 class="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
            <h2 class="font-heading text-xl sm:text-2xl uppercase text-gold break-words">
              Open Graph &amp; Social Media Card
            </h2>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <UiLabel for="og-site-name">Nama Situs (og:site_name)</UiLabel>
              <UiInput id="og-site-name" v-model="seoForm.ogSiteName" type="text" />
            </div>

            <div>
              <UiLabel for="og-twitter-card">Tipe Twitter / X Card</UiLabel>
              <UiSelect
                id="og-twitter-card"
                :model-value="seoForm.twitterCard"
                :options="twitterCardOptions"
                @update:model-value="(v) => (seoForm.twitterCard = v as 'summary_large_image' | 'summary')"
              />
            </div>
          </div>

          <div>
            <UiLabel for="og-title">Open Graph Title (og:title)</UiLabel>
            <UiInput id="og-title" v-model="seoForm.ogTitle" type="text" />
          </div>

          <div>
            <UiLabel for="og-desc">Open Graph Description (og:description)</UiLabel>
            <UiTextarea id="og-desc" v-model="seoForm.ogDescription" rows="3" />
          </div>

          <div class="pt-2 border-t border-white/10">
            <ImageInput
              id="og-image-input"
              v-model="seoForm.ogImageUrl"
              label="Media Image Open Graph (Wajib < 200 KB · JPG/PNG)"
              preset="opengraph"
            />
          </div>
        </UiCard>
      </div>

      <!-- Right Column: Live Social Share Preview -->
      <div class="lg:col-span-5 space-y-4 min-w-0">
        <UiCard class="p-4 sm:p-6 space-y-4 lg:sticky lg:top-8 overflow-hidden">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <p class="text-xs font-bold uppercase tracking-widest text-gold">Preview Share Link</p>
            <UiBadge variant="gold">WhatsApp / Discord / X</UiBadge>
          </div>

          <div class="rounded-lg overflow-hidden border border-white/15 bg-[#1E1F22] shadow-xl min-w-0">
            <div class="aspect-[1.91/1] bg-dark relative overflow-hidden border-b border-white/10">
              <img
                v-if="seoForm.ogImageUrl"
                :src="seoForm.ogImageUrl"
                alt="Open Graph Preview"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full flex items-center justify-center text-xs text-white/35">
                Belum ada gambar Open Graph
              </div>
            </div>

            <div class="p-4 space-y-1.5 min-w-0">
              <p class="text-[10px] uppercase tracking-wider text-white/45 break-words">
                {{ previewDomain }} · {{ seoForm.ogSiteName }}
              </p>
              <p class="font-semibold text-sm text-cream line-clamp-2 break-words">
                {{ seoForm.ogTitle || seoForm.siteTitle }}
              </p>
              <p class="text-xs text-white/60 line-clamp-3 leading-relaxed break-words">
                {{ seoForm.ogDescription || seoForm.metaDescription }}
              </p>
            </div>
          </div>

          <div class="rounded-md bg-dark/60 border border-white/10 p-3.5 text-[11px] text-white/55 space-y-1.5 leading-relaxed">
            <p class="text-gold font-semibold uppercase tracking-wider text-[10px]">Catatan Sosial Media:</p>
            <p>• Upload otomatis dikonversi ke format <strong>JPG (&lt; 200 KB)</strong> agar kompatibel dengan WhatsApp, Discord, Facebook, Telegram, dan X.</p>
            <p>• Disarankan rasio landscape <strong>1200 × 630 px</strong>.</p>
          </div>
        </UiCard>
      </div>
    </div>
  </form>
</template>
