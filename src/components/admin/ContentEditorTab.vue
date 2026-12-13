<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch, onMounted } from 'vue';
import { Palette, Plus, RotateCcw, Save, Trash2 } from 'lucide-vue-next';
import { DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import { useSiteStore } from '@/stores/siteStore';
import { useToastStore } from '@/stores/toastStore';
import { DEFAULT_THEME_PALETTE, THEME_PRESETS, applyThemePalette } from '@/utils/theme';
import ImageInput from '@/components/admin/ImageInput.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiCard from '@/components/ui/UiCard.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiLabel from '@/components/ui/UiLabel.vue';
import UiSelect from '@/components/ui/UiSelect.vue';
import UiSwitch from '@/components/ui/UiSwitch.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import type { SiteContent, ThemePalette } from '@/types/content';

function clonePlain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

const siteStore = useSiteStore();
const toast = useToastStore();

const form = ref<SiteContent>(clonePlain(siteStore.content));
const saving = ref(false);
const activeSection = ref<
  'hero' | 'theme' | 'identity' | 'story' | 'command' | 'territory' | 'join' | 'rules' | 'links' | 'footer'
>('hero');

watch(
  () => siteStore.content,
  (val) => {
    form.value = clonePlain(val);
  },
  { deep: true }
);

watch(
  () => form.value.theme,
  (val) => {
    if (val) applyThemePalette(val);
  },
  { deep: true }
);

onBeforeUnmount(() => {
  applyThemePalette(siteStore.content.theme);
});

const sections = [
  { id: 'hero', label: 'Navbar & Hero' },
  { id: 'theme', label: 'Tema & Warna' },
  { id: 'identity', label: 'Identity' },
  { id: 'story', label: 'Story & Gambar' },
  { id: 'command', label: 'High Command' },
  { id: 'territory', label: 'Territory' },
  { id: 'join', label: 'Recruitment & Modal' },
  { id: 'rules', label: 'Rules' },
  { id: 'links', label: 'Link Discord & WA' },
  { id: 'footer', label: 'Footer' },
] as const;

const themeFields: { key: keyof ThemePalette; label: string; hint: string }[] = [
  { key: 'gold', label: 'Primary / Accent Emas', hint: 'Tombol utama, highlight teks, border aksen.' },
  { key: 'accent', label: 'Secondary Accent', hint: 'Hover state & warna pendukung.' },
  { key: 'dark', label: 'Background Utama', hint: 'Latar belakang halaman utama & admin.' },
  { key: 'surface', label: 'Background Card / Panel', hint: 'Kartu, sidebar, dan modal.' },
  { key: 'surface2', label: 'Surface Sekunder', hint: 'Item list & box bersarang.' },
  { key: 'cream', label: 'Teks Utama', hint: 'Warna teks heading dan isi paragraf.' },
  { key: 'muted', label: 'Teks Redup / Muted', hint: 'Caption, label kecil, metadata.' },
];

function applyPreset(palette: ThemePalette) {
  form.value.theme = clonePlain(palette);
}

function resetThemeOnly() {
  form.value.theme = clonePlain(DEFAULT_THEME_PALETTE);
}

function addZone() {
  if (!Array.isArray(form.value.territory.zones)) form.value.territory.zones = [];
  form.value.territory.zones.push({
    name: 'Lokasi Baru',
    tag: 'Area Operasi',
    description: 'Keterangan singkat mengenai lokasi dan perannya bagi organisasi.',
  });
}

function removeZone(index: number) {
  form.value.territory.zones.splice(index, 1);
}

function addRuleGroup() {
  if (!form.value.rules) {
    form.value.rules = clonePlain(DEFAULT_SITE_CONTENT.rules);
  }
  form.value.rules.groups.push({
    title: 'Kategori Aturan Baru',
    tag: 'Protocol',
    items: ['Aturan baru...'],
  });
}

function removeRuleGroup(index: number) {
  form.value.rules.groups.splice(index, 1);
}

function addRuleItem(groupIdx: number) {
  form.value.rules.groups[groupIdx].items.push('Poin aturan baru...');
}

function removeRuleItem(groupIdx: number, itemIdx: number) {
  form.value.rules.groups[groupIdx].items.splice(itemIdx, 1);
}

const sectionOptions = computed(() =>
  sections.map((s) => ({ value: s.id, label: s.label }))
);

function addRequirement() {
  form.value.joinModal.requirements.push('Requirement baru');
}

function removeRequirement(index: number) {
  form.value.joinModal.requirements.splice(index, 1);
}

function resetToDefault() {
  form.value = clonePlain(DEFAULT_SITE_CONTENT);
  toast.show('Form dikembalikan ke template default (klik Simpan untuk menerapkan).', 'info');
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
    await siteStore.saveContent(clonePlain(form.value));
    toast.success('Konten utama berhasil disimpan dan langsung live.');
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menyimpan konten.');
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <form class="space-y-6" @submit.prevent="handleSave">
    <!-- Section Switcher & Save Bar -->
    <UiCard class="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <!-- Mobile Dropdown Switcher -->
      <div class="sm:hidden">
        <UiLabel for="section-switcher-mobile">Pilih Bagian Halaman</UiLabel>
        <UiSelect
          id="section-switcher-mobile"
          :model-value="activeSection"
          :options="sectionOptions"
          @update:model-value="(v) => (activeSection = v as typeof activeSection)"
        />
      </div>

      <!-- Desktop Pills Switcher -->
      <div class="hidden sm:flex flex-wrap gap-1.5">
        <UiButton
          v-for="sec in sections"
          :key="sec.id"
          size="sm"
          :variant="activeSection === sec.id ? 'default' : 'outline'"
          @click="activeSection = sec.id"
        >
          {{ sec.label }}
        </UiButton>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <UiButton variant="outline" size="sm" @click="resetToDefault">
          <RotateCcw class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Default</span>
        </UiButton>

        <UiButton type="submit" size="sm" :disabled="saving || !siteStore.contentFresh">
          <Save class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}</span>
        </UiButton>
      </div>
    </UiCard>

    <!-- 1. NAVBAR & HERO -->
    <UiCard v-show="activeSection === 'hero'" class="p-6 space-y-6">
      <div class="border-b border-white/10 pb-3">
        <h2 class="font-heading text-2xl uppercase text-gold">Navbar &amp; Hero Section</h2>
        <p class="text-xs text-white/50 mt-1">Atur logo, identitas brand, teks hero, tombol CTA, dan artwork hero.</p>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <UiLabel>Logo Inisial</UiLabel>
          <UiInput v-model="form.brand.shortName" type="text" />
        </div>
        <div>
          <UiLabel>Nama Organisasi</UiLabel>
          <UiInput v-model="form.brand.name" type="text" />
        </div>
        <div>
          <UiLabel>Tagline Brand</UiLabel>
          <UiInput v-model="form.brand.tagline" type="text" />
        </div>
        <div>
          <UiLabel>Teks Button Join Navbar</UiLabel>
          <UiInput v-model="form.brand.navJoinText" type="text" />
        </div>
      </div>

      <div class="grid sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
        <div>
          <UiLabel>Hero Eyebrow</UiLabel>
          <UiInput v-model="form.hero.eyebrow" type="text" />
        </div>
        <div>
          <UiLabel>Hero Judul Baris 1</UiLabel>
          <UiInput v-model="form.hero.titleTop" type="text" />
        </div>
        <div>
          <UiLabel>Hero Judul Emas</UiLabel>
          <UiInput v-model="form.hero.titleAccent" type="text" />
        </div>
      </div>

      <div>
        <UiLabel>Hero Subtitle</UiLabel>
        <UiTextarea v-model="form.hero.subtitle" rows="2" />
      </div>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <UiLabel>Button Utama (Teks)</UiLabel>
          <UiInput v-model="form.hero.primaryBtnText" type="text" />
        </div>
        <div>
          <UiLabel>Button Utama (Link / #Anchor)</UiLabel>
          <UiInput v-model="form.hero.primaryBtnHref" type="text" />
        </div>
        <div>
          <UiLabel>Button Join Hero (Teks)</UiLabel>
          <UiInput v-model="form.hero.secondaryBtnText" type="text" />
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <UiLabel>Label Bawah Kiri</UiLabel>
          <UiInput v-model="form.hero.bottomMotif" type="text" />
        </div>
        <div>
          <UiLabel>Kode Bawah Kanan</UiLabel>
          <UiInput v-model="form.hero.codeLabel" type="text" />
        </div>
      </div>

      <div class="pt-4 border-t border-white/10 grid md:grid-cols-3 gap-6">
        <ImageInput id="brand-logo-img" v-model="form.brand.logoUrl" label="Logo Kartel (Navbar & Footer)" />
        <ImageInput id="hero-char-img" v-model="form.hero.characterImageUrl" label="Gambar Artwork Hero (Kiri)" />
        <ImageInput id="hero-bg-img" v-model="form.hero.bgImageUrl" label="Gambar Background Hero" />
      </div>
    </UiCard>

    <!-- 2. IDENTITY -->
    <UiCard v-show="activeSection === 'identity'" class="p-6 space-y-5">
      <div class="border-b border-white/10 pb-3">
        <h2 class="font-heading text-2xl uppercase text-gold">Identity Section</h2>
        <p class="text-xs text-white/50 mt-1">Profil singkat dan 4 kotak statistik identitas kartel.</p>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <UiLabel>Eyebrow</UiLabel>
          <UiInput v-model="form.identity.eyebrow" type="text" />
        </div>
        <div>
          <UiLabel>Judul Baris 1</UiLabel>
          <UiInput v-model="form.identity.titleLine1" type="text" />
        </div>
        <div>
          <UiLabel>Judul Baris 2</UiLabel>
          <UiInput v-model="form.identity.titleLine2" type="text" />
        </div>
        <div>
          <UiLabel>Judul Emas</UiLabel>
          <UiInput v-model="form.identity.titleAccent" type="text" />
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <UiLabel>Paragraf 1</UiLabel>
          <UiTextarea v-model="form.identity.paragraph1" rows="4" />
        </div>
        <div>
          <UiLabel>Paragraf 2</UiLabel>
          <UiTextarea v-model="form.identity.paragraph2" rows="4" />
        </div>
      </div>

      <div class="pt-4 border-t border-white/10">
        <UiLabel class="text-gold mb-3">4 Info Box Identitas</UiLabel>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            v-for="(stat, idx) in form.identity.stats"
            :key="idx"
            class="rounded-md bg-dark/60 border border-white/10 p-3.5 space-y-2.5"
          >
            <UiInput v-model="stat.label" type="text" placeholder="Label" class="h-9 text-xs" />
            <UiInput v-model="stat.value" type="text" placeholder="Value" class="h-9" />
            <div class="flex items-center justify-between pt-1">
              <span class="text-xs text-white/65">Warna Emas</span>
              <UiSwitch v-model="stat.accent" />
            </div>
          </div>
        </div>
      </div>
    </UiCard>

    <!-- 3. STORY -->
    <UiCard v-show="activeSection === 'story'" class="p-6 space-y-6">
      <div class="border-b border-white/10 pb-3">
        <h2 class="font-heading text-2xl uppercase text-gold">Our Story Section</h2>
        <p class="text-xs text-white/50 mt-1">Atur cerita 3 chapter dan foto pendukungnya.</p>
      </div>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <UiLabel>Eyebrow</UiLabel>
          <UiInput v-model="form.story.eyebrow" type="text" />
        </div>
        <div>
          <UiLabel>Judul Prefix</UiLabel>
          <UiInput v-model="form.story.titlePrefix" type="text" />
        </div>
        <div>
          <UiLabel>Judul Emas</UiLabel>
          <UiInput v-model="form.story.titleAccent" type="text" />
        </div>
      </div>

      <div>
        <UiLabel>Subtitle Story</UiLabel>
        <UiInput v-model="form.story.subtitle" type="text" />
      </div>

      <!-- Chapter 1 -->
      <div class="border-t border-white/10 pt-5 space-y-4">
        <p class="text-xs font-bold uppercase tracking-widest text-gold">Chapter 01</p>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <UiInput v-model="form.story.chapter1.badge" type="text" placeholder="Badge" />
          <UiInput v-model="form.story.chapter1.eyebrow" type="text" placeholder="Eyebrow" />
          <UiInput v-model="form.story.chapter1.titleTop" type="text" placeholder="Judul Atas" />
          <UiInput v-model="form.story.chapter1.titleAccent" type="text" placeholder="Judul Emas" />
        </div>
        <div class="space-y-2.5">
          <UiTextarea
            v-for="(_, idx) in form.story.chapter1.paragraphs"
            :key="idx"
            v-model="form.story.chapter1.paragraphs[idx]"
            rows="2"
          />
        </div>
        <ImageInput id="ch1-img" v-model="form.story.chapter1.imageUrl" label="Gambar Chapter 01" />
      </div>

      <!-- Chapter 2 -->
      <div class="border-t border-white/10 pt-5 space-y-4">
        <p class="text-xs font-bold uppercase tracking-widest text-gold">Chapter 02</p>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <UiInput v-model="form.story.chapter2.badge" type="text" placeholder="Badge" />
          <UiInput v-model="form.story.chapter2.eyebrow" type="text" placeholder="Eyebrow" />
          <UiInput v-model="form.story.chapter2.titleTop" type="text" placeholder="Judul Atas" />
          <UiInput v-model="form.story.chapter2.titleAccent" type="text" placeholder="Judul Emas" />
        </div>
        <div class="space-y-2.5">
          <UiTextarea
            v-for="(_, idx) in form.story.chapter2.paragraphs"
            :key="idx"
            v-model="form.story.chapter2.paragraphs[idx]"
            rows="2"
          />
        </div>
        <ImageInput id="ch2-img" v-model="form.story.chapter2.imageUrl" label="Gambar Chapter 02 (Mansion)" />
      </div>

      <!-- Chapter 3 -->
      <div class="border-t border-white/10 pt-5 space-y-4">
        <p class="text-xs font-bold uppercase tracking-widest text-gold">Chapter 03</p>
        <div class="grid sm:grid-cols-3 gap-4">
          <UiInput v-model="form.story.chapter3.eyebrow" type="text" placeholder="Eyebrow" />
          <UiInput v-model="form.story.chapter3.titleTop" type="text" placeholder="Judul Atas" />
          <UiInput v-model="form.story.chapter3.titleAccent" type="text" placeholder="Judul Emas" />
        </div>
        <div class="space-y-2.5">
          <UiTextarea
            v-for="(_, idx) in form.story.chapter3.paragraphs"
            :key="idx"
            v-model="form.story.chapter3.paragraphs[idx]"
            rows="2"
          />
        </div>
        <div>
          <UiLabel>Quote</UiLabel>
          <UiInput v-model="form.story.chapter3.quote" type="text" />
        </div>
      </div>
    </UiCard>

    <!-- 4. HIGH COMMAND HEADER -->
    <UiCard v-show="activeSection === 'command'" class="p-6 space-y-5">
      <div class="border-b border-white/10 pb-3">
        <h2 class="font-heading text-2xl uppercase text-gold">High Command Section</h2>
        <p class="text-xs text-white/55 mt-1">
          Kartu 4 pimpinan diambil otomatis dari menu <strong>Manajemen Anggota</strong> yang ditandai sebagai <em>High Command</em>.
        </p>
      </div>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <UiLabel>Eyebrow</UiLabel>
          <UiInput v-model="form.command.eyebrow" type="text" />
        </div>
        <div>
          <UiLabel>Judul Prefix</UiLabel>
          <UiInput v-model="form.command.titlePrefix" type="text" />
        </div>
        <div>
          <UiLabel>Judul Emas</UiLabel>
          <UiInput v-model="form.command.titleAccent" type="text" />
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <UiLabel>Subtitle</UiLabel>
          <UiInput v-model="form.command.subtitle" type="text" />
        </div>
        <div>
          <UiLabel>Teks Button Lihat Semua Anggota</UiLabel>
          <UiInput v-model="form.command.viewAllBtnText" type="text" />
        </div>
      </div>

      <div>
        <UiLabel>Catatan Bawah</UiLabel>
        <UiInput v-model="form.command.footnote" type="text" />
      </div>
    </UiCard>

    <!-- 5. TERRITORY -->
    <UiCard v-show="activeSection === 'territory'" class="p-6 space-y-5">
      <div class="border-b border-white/10 pb-3">
        <h2 class="font-heading text-2xl uppercase text-gold">Territory Section</h2>
      </div>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <UiLabel>Eyebrow</UiLabel>
          <UiInput v-model="form.territory.eyebrow" type="text" />
        </div>
        <div>
          <UiLabel>Judul Atas</UiLabel>
          <UiInput v-model="form.territory.titleTop" type="text" />
        </div>
        <div>
          <UiLabel>Judul Emas</UiLabel>
          <UiInput v-model="form.territory.titleAccent" type="text" />
        </div>
      </div>

      <div>
        <UiLabel>Deskripsi Territory</UiLabel>
        <UiTextarea v-model="form.territory.description" rows="2" />
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <UiLabel>Badge Status</UiLabel>
          <UiInput v-model="form.territory.badgeText" type="text" />
        </div>
        <div>
          <UiLabel>Watermark Teks Outline</UiLabel>
          <UiInput v-model="form.territory.watermark" type="text" />
        </div>
      </div>

      <ImageInput id="territory-bg-img" v-model="form.territory.bgImageUrl" label="Gambar Background / Peta Territory" />

      <!-- Territory Zones / Keterangan Lokasi -->
      <div class="border-t border-white/10 pt-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="text-xs font-bold uppercase tracking-widest text-gold">Detail Tekstual Zona Wilayah</p>
            <p class="text-[11px] text-white/50 mt-0.5">
              Ditampilkan sebagai keterangan titik wilayah di samping/bawah peta Territory.
            </p>
          </div>
          <UiButton variant="outline" size="sm" @click="addZone">
            <Plus class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tambah Lokasi</span>
          </UiButton>
        </div>

        <div v-if="form.territory.zones?.length" class="space-y-3">
          <div
            v-for="(zone, idx) in form.territory.zones"
            :key="idx"
            class="border border-white/10 bg-dark/40 p-4 rounded-md space-y-3"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="grid sm:grid-cols-2 gap-3 flex-1">
                <div>
                  <UiLabel>Nama Lokasi</UiLabel>
                  <UiInput v-model="zone.name" type="text" placeholder="Suburban Compound" />
                </div>
                <div>
                  <UiLabel>Kategori / Tag</UiLabel>
                  <UiInput v-model="zone.tag" type="text" placeholder="HQ & Safe House" />
                </div>
              </div>
              <UiButton
                variant="outline"
                size="icon"
                class="mt-6 text-red-400 hover:border-red-500 hover:text-red-300 shrink-0"
                aria-label="Hapus lokasi"
                @click="removeZone(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </UiButton>
            </div>
            <div>
              <UiLabel>Keterangan Lokasi</UiLabel>
              <UiTextarea v-model="zone.description" rows="2" />
            </div>
          </div>
        </div>
        <p v-else class="text-xs text-white/45">Belum ada detail lokasi wilayah.</p>
      </div>
    </UiCard>

    <!-- 1B. TEMA & WARNA DINAMIS -->
    <UiCard v-show="activeSection === 'theme'" class="p-6 space-y-6">
      <div class="border-b border-white/10 pb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 class="font-heading text-2xl uppercase text-gold flex items-center gap-2">
            <Palette class="w-5 h-5" aria-hidden="true" />
            <span>Tema &amp; Warna Dinamis</span>
          </h2>
          <p class="text-xs text-white/50 mt-1">
            Ubah palet warna seluruh web secara instan (live preview aktif saat Anda memilih warna; klik Simpan Perubahan untuk mempublikasikan).
          </p>
        </div>
        <UiButton variant="outline" size="sm" @click="resetThemeOnly">
          <RotateCcw class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Warna Default</span>
        </UiButton>
      </div>

      <!-- Presets -->
      <div>
        <p class="text-[10px] tracking-[.25em] uppercase text-white/60 mb-3">Preset Siap Pakai</p>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button
            v-for="preset in THEME_PRESETS"
            :key="preset.id"
            type="button"
            class="text-left border border-white/10 hover:border-gold/60 bg-dark/50 p-3.5 rounded-md transition cursor-pointer"
            @click="applyPreset(preset.palette)"
          >
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="font-heading text-base uppercase tracking-wider text-cream">{{ preset.name }}</span>
              <span class="flex items-center gap-1">
                <span class="w-3.5 h-3.5 rounded-full border border-white/20" :style="{ backgroundColor: preset.palette.dark }" />
                <span class="w-3.5 h-3.5 rounded-full border border-white/20" :style="{ backgroundColor: preset.palette.gold }" />
                <span class="w-3.5 h-3.5 rounded-full border border-white/20" :style="{ backgroundColor: preset.palette.accent }" />
              </span>
            </div>
            <p class="text-[11px] text-white/55 leading-relaxed">{{ preset.description }}</p>
          </button>
        </div>
      </div>

      <!-- Custom Pickers -->
      <div class="border-t border-white/10 pt-5">
        <p class="text-[10px] tracking-[.25em] uppercase text-white/60 mb-3">Kustomisasi Warna Manual</p>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="field in themeFields"
            :key="field.key"
            class="border border-white/10 bg-dark/40 p-3.5 rounded-md space-y-2"
          >
            <div class="flex items-center justify-between gap-2">
              <UiLabel :for="`theme-color-${field.key}`" class="mb-0">{{ field.label }}</UiLabel>
              <input
                :id="`theme-color-${field.key}`"
                v-model="form.theme[field.key]"
                type="color"
                class="h-7 w-10 cursor-pointer rounded border border-white/20 bg-transparent p-0.5"
              />
            </div>
            <UiInput v-model="form.theme[field.key]" type="text" class="h-8 font-mono text-xs uppercase" />
            <p class="text-[11px] text-white/45">{{ field.hint }}</p>
          </div>
        </div>
      </div>
    </UiCard>

    <!-- RULES SECTION -->
    <UiCard v-show="activeSection === 'rules'" class="p-6 space-y-6">
      <div class="border-b border-white/10 pb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 class="font-heading text-2xl uppercase text-gold">Halaman Rules &amp; Code of Conduct</h2>
          <p class="text-xs text-white/50 mt-1">
            Mengatur konten halaman publik <code class="text-gold">/rules</code> untuk aturan IC maupun OOC.
          </p>
        </div>
        <UiButton variant="outline" size="sm" @click="addRuleGroup">
          <Plus class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tambah Kategori Rules</span>
        </UiButton>
      </div>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <UiLabel>Eyebrow</UiLabel>
          <UiInput v-model="form.rules.eyebrow" type="text" />
        </div>
        <div>
          <UiLabel>Judul Atas</UiLabel>
          <UiInput v-model="form.rules.titleTop" type="text" />
        </div>
        <div>
          <UiLabel>Judul Aksen</UiLabel>
          <UiInput v-model="form.rules.titleAccent" type="text" />
        </div>
      </div>

      <div>
        <UiLabel>Subtitle</UiLabel>
        <UiTextarea v-model="form.rules.subtitle" rows="2" />
      </div>

      <div class="space-y-4">
        <div
          v-for="(group, gIdx) in form.rules.groups"
          :key="gIdx"
          class="border border-white/10 bg-dark/40 p-4 rounded-md space-y-4"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="grid sm:grid-cols-2 gap-3 flex-1">
              <div>
                <UiLabel>Judul Kategori</UiLabel>
                <UiInput v-model="group.title" type="text" />
              </div>
              <div>
                <UiLabel>Tag Badge</UiLabel>
                <UiInput v-model="group.tag" type="text" />
              </div>
            </div>
            <UiButton
              variant="outline"
              size="icon"
              class="mt-6 text-red-400 hover:border-red-500 hover:text-red-300 shrink-0"
              aria-label="Hapus kategori rules"
              @click="removeRuleGroup(gIdx)"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </UiButton>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <UiLabel class="mb-0">Poin Aturan</UiLabel>
              <UiButton variant="outline" size="sm" @click="addRuleItem(gIdx)">
                <Plus class="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tambah Poin</span>
              </UiButton>
            </div>
            <div v-for="(_, iIdx) in group.items" :key="iIdx" class="flex items-center gap-2">
              <UiInput v-model="group.items[iIdx]" type="text" class="h-9 text-xs" />
              <UiButton
                variant="outline"
                size="icon"
                class="text-red-400 hover:border-red-500 hover:text-red-300 shrink-0"
                aria-label="Hapus poin aturan"
                @click="removeRuleItem(gIdx, iIdx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </UiButton>
            </div>
          </div>
        </div>
      </div>
    </UiCard>

    <!-- 6. RECRUITMENT & JOIN MODAL -->
    <UiCard v-show="activeSection === 'join'" class="p-6 space-y-6">
      <div class="border-b border-white/10 pb-3">
        <h2 class="font-heading text-2xl uppercase text-gold">
          Recruitment &amp; Join Modal (Requirements + Discord/WA)
        </h2>
      </div>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <UiLabel>Eyebrow</UiLabel>
          <UiInput v-model="form.recruitment.eyebrow" type="text" />
        </div>
        <div>
          <UiLabel>Judul Atas</UiLabel>
          <UiInput v-model="form.recruitment.titleTop" type="text" />
        </div>
        <div>
          <UiLabel>Judul Emas</UiLabel>
          <UiInput v-model="form.recruitment.titleAccent" type="text" />
        </div>
      </div>

      <div>
        <UiLabel>Deskripsi Recruitment</UiLabel>
        <UiTextarea v-model="form.recruitment.description" rows="2" />
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <UiLabel>Teks Button CTA Join</UiLabel>
          <UiInput v-model="form.recruitment.ctaText" type="text" />
        </div>
        <div>
          <UiLabel>Teks Kecil Bawah Button</UiLabel>
          <UiInput v-model="form.recruitment.helperText" type="text" />
        </div>
      </div>

      <div class="border-t border-white/10 pt-5 space-y-4">
        <p class="text-xs font-bold uppercase tracking-widest text-gold">Isi Modal Join</p>

        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <UiLabel>Judul Modal</UiLabel>
            <UiInput v-model="form.joinModal.title" type="text" />
          </div>
          <div>
            <UiLabel>Subtitle Modal</UiLabel>
            <UiInput v-model="form.joinModal.subtitle" type="text" />
          </div>
        </div>

        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <UiLabel>Label Button Discord</UiLabel>
            <UiInput v-model="form.joinModal.discordLabel" type="text" />
          </div>
          <div>
            <UiLabel>URL Discord</UiLabel>
            <UiInput v-model="form.joinModal.discordUrl" type="url" />
          </div>
          <div>
            <UiLabel>Label Button WhatsApp</UiLabel>
            <UiInput v-model="form.joinModal.whatsappLabel" type="text" />
          </div>
          <div>
            <UiLabel>URL WhatsApp</UiLabel>
            <UiInput v-model="form.joinModal.whatsappUrl" type="url" />
          </div>
        </div>

        <div class="pt-2 border-t border-white/10">
          <UiLabel>Discord Webhook URL (Notifikasi Form Pendaftaran)</UiLabel>
          <UiInput
            v-model="form.joinModal.discordWebhookUrl"
            type="url"
            placeholder="https://discord.com/api/webhooks/..."
          />
          <p class="text-[11px] text-white/45 mt-1">
            Opsional. Bila diisi, setiap pelamar baru dari tombol Join akan otomatis mengirim embed ke channel Discord ini. Disembunyikan dari pengunjung publik.
          </p>
        </div>

        <div class="pt-2">
          <div class="flex items-center justify-between mb-3">
            <UiLabel class="mb-0">Daftar Requirements</UiLabel>
            <UiButton variant="outline" size="sm" @click="addRequirement">
              <Plus class="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tambah Syarat</span>
            </UiButton>
          </div>

          <div class="space-y-2">
            <div v-for="(_, idx) in form.joinModal.requirements" :key="idx" class="flex items-center gap-2">
              <UiInput v-model="form.joinModal.requirements[idx]" type="text" class="h-9 text-xs" />
              <UiButton
                variant="outline"
                size="icon"
                class="text-red-400 hover:border-red-500 hover:text-red-300 shrink-0"
                aria-label="Hapus requirement"
                @click="removeRequirement(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </UiButton>
            </div>
          </div>
        </div>
      </div>
    </UiCard>

    <!-- 7. LINK DISCORD & WHATSAPP -->
    <UiCard v-show="activeSection === 'links'" class="p-6 space-y-6">
      <div class="border-b border-white/10 pb-3">
        <h2 class="font-heading text-2xl uppercase text-gold">Link Discord &amp; WhatsApp</h2>
        <p class="text-xs text-white/50 mt-1">
          Atur seluruh link undangan Discord &amp; WhatsApp yang tampil di tombol Join Modal dan Footer.
        </p>
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <UiLabel>Label Button Discord (Join Modal)</UiLabel>
          <UiInput v-model="form.joinModal.discordLabel" type="text" />
        </div>
        <div>
          <UiLabel>URL Discord (Join Modal)</UiLabel>
          <UiInput v-model="form.joinModal.discordUrl" type="url" placeholder="https://dsc.gg/..." />
        </div>
        <div>
          <UiLabel>Label Button WhatsApp (Join Modal)</UiLabel>
          <UiInput v-model="form.joinModal.whatsappLabel" type="text" />
        </div>
        <div>
          <UiLabel>URL WhatsApp (Join Modal)</UiLabel>
          <UiInput v-model="form.joinModal.whatsappUrl" type="url" placeholder="https://wa.me/628..." />
        </div>
      </div>

      <div class="border-t border-white/10 pt-5 space-y-4">
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <UiLabel>Label Link Discord (Footer)</UiLabel>
            <UiInput v-model="form.footer.discordLabel" type="text" />
          </div>
          <div>
            <UiLabel>URL Link Discord (Footer)</UiLabel>
            <UiInput v-model="form.footer.discordUrl" type="url" placeholder="https://dsc.gg/..." />
          </div>
        </div>

        <div>
          <UiLabel>Discord Webhook URL (Notifikasi Rekrutmen)</UiLabel>
          <UiInput
            v-model="form.joinModal.discordWebhookUrl"
            type="url"
            placeholder="https://discord.com/api/webhooks/..."
          />
        </div>
      </div>
    </UiCard>

    <!-- 8. FOOTER -->
    <UiCard v-show="activeSection === 'footer'" class="p-6 space-y-5">
      <div class="border-b border-white/10 pb-3">
        <h2 class="font-heading text-2xl uppercase text-gold">Footer Section</h2>
      </div>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <UiLabel>Copyright</UiLabel>
          <UiInput v-model="form.footer.copyright" type="text" />
        </div>
        <div>
          <UiLabel>Subtext</UiLabel>
          <UiInput v-model="form.footer.subtext" type="text" />
        </div>
        <div>
          <UiLabel>Motto</UiLabel>
          <UiInput v-model="form.footer.motto" type="text" />
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <UiLabel>Label Link Discord Footer</UiLabel>
          <UiInput v-model="form.footer.discordLabel" type="text" />
        </div>
        <div>
          <UiLabel>URL Link Discord Footer</UiLabel>
          <UiInput v-model="form.footer.discordUrl" type="url" />
        </div>
      </div>
    </UiCard>
  </form>
</template>
