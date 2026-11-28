<script setup lang="ts">
import { ref, watch } from 'vue';
import { Plus, RotateCcw, Save, Trash2 } from 'lucide-vue-next';
import { DEFAULT_SITE_CONTENT } from '@/data/defaultContent';
import { useSiteStore } from '@/stores/siteStore';
import { useToastStore } from '@/stores/toastStore';
import ImageInput from '@/components/admin/ImageInput.vue';
import type { SiteContent } from '@/types/content';

const siteStore = useSiteStore();
const toast = useToastStore();

const form = ref<SiteContent>(structuredClone(siteStore.content));
const saving = ref(false);
const activeSection = ref<'hero' | 'identity' | 'story' | 'command' | 'territory' | 'join' | 'footer'>('hero');

watch(
  () => siteStore.content,
  (val) => {
    form.value = structuredClone(val);
  },
  { deep: true }
);

const sections = [
  { id: 'hero', label: 'Navbar & Hero' },
  { id: 'identity', label: 'Identity' },
  { id: 'story', label: 'Story & Gambar' },
  { id: 'command', label: 'High Command' },
  { id: 'territory', label: 'Territory' },
  { id: 'join', label: 'Recruitment & Join Modal' },
  { id: 'footer', label: 'Footer' },
] as const;

function addRequirement() {
  form.value.joinModal.requirements.push('Requirement baru');
}

function removeRequirement(index: number) {
  form.value.joinModal.requirements.splice(index, 1);
}

function resetToDefault() {
  form.value = structuredClone(DEFAULT_SITE_CONTENT);
  toast.show('Form dikembalikan ke template default (klik Simpan untuk menerapkan).', 'info');
}

async function handleSave() {
  saving.value = true;
  try {
    await siteStore.saveContent(form.value);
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
    <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface border border-white/10 p-4">
      <div class="flex flex-wrap gap-1.5">
        <button
          v-for="sec in sections"
          :key="sec.id"
          type="button"
          :class="[
            'px-3.5 py-2 text-[11px] uppercase tracking-wider border transition cursor-pointer',
            activeSection === sec.id
              ? 'bg-gold border-gold text-dark font-bold'
              : 'border-white/10 text-white/65 hover:border-gold/50 hover:text-cream',
          ]"
          @click="activeSection = sec.id"
        >
          {{ sec.label }}
        </button>
      </div>

      <div class="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2.5 text-[11px] uppercase tracking-wider text-white/65 hover:border-gold hover:text-gold transition cursor-pointer"
          @click="resetToDefault"
        >
          <RotateCcw class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Default</span>
        </button>

        <button
          type="submit"
          :disabled="saving"
          class="inline-flex items-center gap-2 bg-gold hover:bg-cream text-dark px-5 py-2.5 text-[11px] font-bold uppercase tracking-[.18em] transition disabled:opacity-50 cursor-pointer"
        >
          <Save class="w-3.5 h-3.5" aria-hidden="true" />
          <span>{{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}</span>
        </button>
      </div>
    </div>

    <!-- 1. NAVBAR & HERO -->
    <div v-show="activeSection === 'hero'" class="bg-surface border border-white/10 p-6 space-y-6">
      <h2 class="font-heading text-2xl uppercase text-gold border-b border-white/10 pb-3">
        Navbar &amp; Hero Section
      </h2>

      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Logo Inisial</label>
          <input v-model="form.brand.shortName" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Nama Organisasi</label>
          <input v-model="form.brand.name" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Tagline Brand</label>
          <input v-model="form.brand.tagline" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Teks Button Join Navbar</label>
          <input v-model="form.brand.navJoinText" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div class="grid sm:grid-cols-3 gap-4 pt-4 border-t border-white/10">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Hero Eyebrow</label>
          <input v-model="form.hero.eyebrow" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Hero Judul Baris 1</label>
          <input v-model="form.hero.titleTop" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Hero Judul Emas</label>
          <input v-model="form.hero.titleAccent" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div>
        <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Hero Subtitle</label>
        <textarea v-model="form.hero.subtitle" rows="2" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
      </div>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Button Utama (Teks)</label>
          <input v-model="form.hero.primaryBtnText" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Button Utama (Link / #Anchor)</label>
          <input v-model="form.hero.primaryBtnHref" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Button Join Hero (Teks)</label>
          <input v-model="form.hero.secondaryBtnText" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Label Bawah Kiri</label>
          <input v-model="form.hero.bottomMotif" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Kode Bawah Kanan</label>
          <input v-model="form.hero.codeLabel" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div class="pt-4 border-t border-white/10 grid md:grid-cols-3 gap-6">
        <ImageInput id="brand-logo-img" v-model="form.brand.logoUrl" label="Logo Kartel (Navbar & Footer)" />
        <ImageInput id="hero-char-img" v-model="form.hero.characterImageUrl" label="Gambar Artwork Hero (Kiri)" />
        <ImageInput id="hero-bg-img" v-model="form.hero.bgImageUrl" label="Gambar Background Hero" />
      </div>
    </div>

    <!-- 2. IDENTITY -->
    <div v-show="activeSection === 'identity'" class="bg-surface border border-white/10 p-6 space-y-5">
      <h2 class="font-heading text-2xl uppercase text-gold border-b border-white/10 pb-3">
        Identity Section
      </h2>

      <div class="grid sm:grid-cols-4 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Eyebrow</label>
          <input v-model="form.identity.eyebrow" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Baris 1</label>
          <input v-model="form.identity.titleLine1" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Baris 2</label>
          <input v-model="form.identity.titleLine2" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Emas</label>
          <input v-model="form.identity.titleAccent" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Paragraf 1</label>
          <textarea v-model="form.identity.paragraph1" rows="4" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Paragraf 2</label>
          <textarea v-model="form.identity.paragraph2" rows="4" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div class="pt-4 border-t border-white/10">
        <p class="text-[10px] tracking-[.2em] uppercase text-gold mb-3">4 Info Box Identitas</p>
        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div v-for="(stat, idx) in form.identity.stats" :key="idx" class="bg-dark/60 border border-white/10 p-3.5 space-y-2">
            <input v-model="stat.label" type="text" placeholder="Label" class="w-full bg-surface border border-white/15 px-2.5 py-1.5 text-xs text-cream" />
            <input v-model="stat.value" type="text" placeholder="Value" class="w-full bg-surface border border-white/15 px-2.5 py-1.5 text-sm text-cream" />
            <label class="flex items-center gap-2 text-xs text-white/65 cursor-pointer">
              <input v-model="stat.accent" type="checkbox" class="accent-gold" />
              <span>Warna Emas</span>
            </label>
          </div>
        </div>
      </div>
    </div>

    <!-- 3. STORY -->
    <div v-show="activeSection === 'story'" class="bg-surface border border-white/10 p-6 space-y-6">
      <h2 class="font-heading text-2xl uppercase text-gold border-b border-white/10 pb-3">
        Our Story Section
      </h2>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Eyebrow</label>
          <input v-model="form.story.eyebrow" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Prefix</label>
          <input v-model="form.story.titlePrefix" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Emas</label>
          <input v-model="form.story.titleAccent" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div>
        <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Subtitle Story</label>
        <input v-model="form.story.subtitle" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
      </div>

      <!-- Chapter 1 -->
      <div class="border-t border-white/10 pt-5 space-y-4">
        <p class="text-xs font-bold uppercase tracking-widest text-gold">Chapter 01</p>
        <div class="grid sm:grid-cols-4 gap-4">
          <input v-model="form.story.chapter1.badge" type="text" placeholder="Badge" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
          <input v-model="form.story.chapter1.eyebrow" type="text" placeholder="Eyebrow" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
          <input v-model="form.story.chapter1.titleTop" type="text" placeholder="Judul Atas" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
          <input v-model="form.story.chapter1.titleAccent" type="text" placeholder="Judul Emas" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
        </div>
        <div class="space-y-2">
          <textarea
            v-for="(_, idx) in form.story.chapter1.paragraphs"
            :key="idx"
            v-model="form.story.chapter1.paragraphs[idx]"
            rows="2"
            class="w-full bg-dark border border-white/15 px-3.5 py-2 text-sm text-cream"
          />
        </div>
        <ImageInput id="ch1-img" v-model="form.story.chapter1.imageUrl" label="Gambar Chapter 01" />
      </div>

      <!-- Chapter 2 -->
      <div class="border-t border-white/10 pt-5 space-y-4">
        <p class="text-xs font-bold uppercase tracking-widest text-gold">Chapter 02</p>
        <div class="grid sm:grid-cols-4 gap-4">
          <input v-model="form.story.chapter2.badge" type="text" placeholder="Badge" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
          <input v-model="form.story.chapter2.eyebrow" type="text" placeholder="Eyebrow" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
          <input v-model="form.story.chapter2.titleTop" type="text" placeholder="Judul Atas" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
          <input v-model="form.story.chapter2.titleAccent" type="text" placeholder="Judul Emas" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
        </div>
        <div class="space-y-2">
          <textarea
            v-for="(_, idx) in form.story.chapter2.paragraphs"
            :key="idx"
            v-model="form.story.chapter2.paragraphs[idx]"
            rows="2"
            class="w-full bg-dark border border-white/15 px-3.5 py-2 text-sm text-cream"
          />
        </div>
        <ImageInput id="ch2-img" v-model="form.story.chapter2.imageUrl" label="Gambar Chapter 02 (Mansion)" />
      </div>

      <!-- Chapter 3 -->
      <div class="border-t border-white/10 pt-5 space-y-4">
        <p class="text-xs font-bold uppercase tracking-widest text-gold">Chapter 03</p>
        <div class="grid sm:grid-cols-3 gap-4">
          <input v-model="form.story.chapter3.eyebrow" type="text" placeholder="Eyebrow" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
          <input v-model="form.story.chapter3.titleTop" type="text" placeholder="Judul Atas" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
          <input v-model="form.story.chapter3.titleAccent" type="text" placeholder="Judul Emas" class="bg-dark border border-white/15 px-3 py-2 text-sm text-cream" />
        </div>
        <div class="space-y-2">
          <textarea
            v-for="(_, idx) in form.story.chapter3.paragraphs"
            :key="idx"
            v-model="form.story.chapter3.paragraphs[idx]"
            rows="2"
            class="w-full bg-dark border border-white/15 px-3.5 py-2 text-sm text-cream"
          />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Quote</label>
          <input v-model="form.story.chapter3.quote" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>
    </div>

    <!-- 4. HIGH COMMAND HEADER -->
    <div v-show="activeSection === 'command'" class="bg-surface border border-white/10 p-6 space-y-5">
      <h2 class="font-heading text-2xl uppercase text-gold border-b border-white/10 pb-3">
        High Command Section (Header &amp; Button)
      </h2>
      <p class="text-xs text-white/55">
        Kartu 4 pimpinan diambil otomatis dari tab <strong>Manajemen Anggota</strong> yang dicentang sebagai <em>High Command</em>.
      </p>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Eyebrow</label>
          <input v-model="form.command.eyebrow" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Prefix</label>
          <input v-model="form.command.titlePrefix" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Emas</label>
          <input v-model="form.command.titleAccent" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Subtitle</label>
          <input v-model="form.command.subtitle" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Teks Button Lihat Semua Anggota</label>
          <input v-model="form.command.viewAllBtnText" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div>
        <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Catatan Bawah</label>
        <input v-model="form.command.footnote" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
      </div>
    </div>

    <!-- 5. TERRITORY -->
    <div v-show="activeSection === 'territory'" class="bg-surface border border-white/10 p-6 space-y-5">
      <h2 class="font-heading text-2xl uppercase text-gold border-b border-white/10 pb-3">
        Territory Section
      </h2>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Eyebrow</label>
          <input v-model="form.territory.eyebrow" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Atas</label>
          <input v-model="form.territory.titleTop" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Emas</label>
          <input v-model="form.territory.titleAccent" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div>
        <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Deskripsi Territory</label>
        <textarea v-model="form.territory.description" rows="2" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Badge Status</label>
          <input v-model="form.territory.badgeText" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Watermark Teks Outline</label>
          <input v-model="form.territory.watermark" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <ImageInput id="territory-bg-img" v-model="form.territory.bgImageUrl" label="Gambar Background Territory" />
    </div>

    <!-- 6. RECRUITMENT & JOIN MODAL -->
    <div v-show="activeSection === 'join'" class="bg-surface border border-white/10 p-6 space-y-6">
      <h2 class="font-heading text-2xl uppercase text-gold border-b border-white/10 pb-3">
        Recruitment Section &amp; Join Modal (Requirements + Discord/WA)
      </h2>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Eyebrow</label>
          <input v-model="form.recruitment.eyebrow" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Atas</label>
          <input v-model="form.recruitment.titleTop" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Emas</label>
          <input v-model="form.recruitment.titleAccent" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div>
        <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Deskripsi Recruitment</label>
        <textarea v-model="form.recruitment.description" rows="2" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Teks Button CTA Join</label>
          <input v-model="form.recruitment.ctaText" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Teks Kecil Bawah Button</label>
          <input v-model="form.recruitment.helperText" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div class="border-t border-white/10 pt-5 space-y-4">
        <p class="text-xs font-bold uppercase tracking-widest text-gold">Isi Modal Join</p>

        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Judul Modal</label>
            <input v-model="form.joinModal.title" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
          </div>
          <div>
            <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Subtitle Modal</label>
            <input v-model="form.joinModal.subtitle" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
          </div>
        </div>

        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Label Button Discord</label>
            <input v-model="form.joinModal.discordLabel" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
          </div>
          <div>
            <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">URL Discord</label>
            <input v-model="form.joinModal.discordUrl" type="url" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
          </div>
          <div>
            <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Label Button WhatsApp</label>
            <input v-model="form.joinModal.whatsappLabel" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
          </div>
          <div>
            <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">URL WhatsApp</label>
            <input v-model="form.joinModal.whatsappUrl" type="url" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
          </div>
        </div>

        <div class="pt-2">
          <div class="flex items-center justify-between mb-3">
            <p class="text-[10px] tracking-[.2em] uppercase text-white/60">Daftar Requirements</p>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 border border-gold/60 px-3 py-1.5 text-[10px] uppercase tracking-wider text-gold hover:bg-gold hover:text-dark transition cursor-pointer"
              @click="addRequirement"
            >
              <Plus class="w-3 h-3" />
              Tambah Syarat
            </button>
          </div>

          <div class="space-y-2">
            <div v-for="(_, idx) in form.joinModal.requirements" :key="idx" class="flex items-center gap-2">
              <input
                v-model="form.joinModal.requirements[idx]"
                type="text"
                class="flex-1 bg-dark border border-white/15 px-3 py-2 text-xs text-cream"
              />
              <button
                type="button"
                class="p-2 text-red-400 hover:bg-red-950/60 border border-white/10 cursor-pointer"
                aria-label="Hapus requirement"
                @click="removeRequirement(idx)"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 7. FOOTER -->
    <div v-show="activeSection === 'footer'" class="bg-surface border border-white/10 p-6 space-y-5">
      <h2 class="font-heading text-2xl uppercase text-gold border-b border-white/10 pb-3">
        Footer Section
      </h2>

      <div class="grid sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Copyright</label>
          <input v-model="form.footer.copyright" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Subtext</label>
          <input v-model="form.footer.subtext" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Motto</label>
          <input v-model="form.footer.motto" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>

      <div class="grid sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Label Link Discord Footer</label>
          <input v-model="form.footer.discordLabel" type="text" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
        <div>
          <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">URL Link Discord Footer</label>
          <input v-model="form.footer.discordUrl" type="url" class="w-full bg-dark border border-white/15 px-3.5 py-2.5 text-sm text-cream" />
        </div>
      </div>
    </div>
  </form>
</template>
