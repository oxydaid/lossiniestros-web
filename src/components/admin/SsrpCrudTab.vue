<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { ArrowDown, ArrowUp, Edit3, Plus, Trash2 } from 'lucide-vue-next';
import { api } from '@/services/api';
import { formatDate } from '@/utils/date';
import { thumbUrl, useOriginal } from '@/utils/thumb';
import { useSiteStore } from '@/stores/siteStore';
import { useToastStore } from '@/stores/toastStore';
import { renderSafeMarkdown } from '@/utils/markdown';
import ImageInput from '@/components/admin/ImageInput.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiCard from '@/components/ui/UiCard.vue';
import UiDatePicker from '@/components/ui/UiDatePicker.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiLabel from '@/components/ui/UiLabel.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import type { StoryPanel, StorySummary } from '@/types/content';

const siteStore = useSiteStore();
const toast = useToastStore();

const items = ref<StorySummary[]>([]);
const loading = ref(true);
const editorOpen = ref(false);
const editingId = ref<number | null>(null);
const saving = ref(false);
const deleteTarget = ref<StorySummary | null>(null);

// `key` keeps each panel's inputs with it when panels are moved or removed.
let panelKey = 0;
const newPanel = (panel: StoryPanel = { image_url: '', text: '' }) => ({ ...panel, key: ++panelKey });
const emptyForm = () => ({ title: '', story_date: '', participants: '', narrative: '', panels: [newPanel()] });
const form = ref(emptyForm());
const showPreview = ref(false);
const previewHtml = computed(() => renderSafeMarkdown(form.value.narrative));

async function loadItems() {
  loading.value = true;
  try {
    items.value = (await api.getStories(true)).items;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal memuat cerita.');
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingId.value = null;
  form.value = emptyForm();
  showPreview.value = false;
  editorOpen.value = true;
}

async function openEdit(item: StorySummary) {
  try {
    const story = await api.getStory(item.id, true);
    editingId.value = story.id;
    form.value = {
      title: story.title,
      story_date: story.story_date,
      participants: story.participants,
      narrative: story.narrative,
      panels: story.panels.map(newPanel),
    };
    showPreview.value = false;
    editorOpen.value = true;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal membuka cerita.');
  }
}

function movePanel(index: number, step: -1 | 1) {
  const panels = form.value.panels;
  [panels[index], panels[index + step]] = [panels[index + step], panels[index]];
}

async function handleSave() {
  if (form.value.panels.some((p) => !p.image_url)) {
    toast.error('Setiap panel wajib punya gambar.');
    return;
  }
  saving.value = true;
  try {
    const payload = {
      ...form.value,
      panels: form.value.panels.map(({ image_url, text }) => ({ image_url, text })),
    };
    if (editingId.value !== null) await api.updateStory(editingId.value, payload);
    else await api.createStory(payload);
    siteStore.markMutated();
    editorOpen.value = false;
    toast.success('Cerita tersimpan.');
    await loadItems();
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menyimpan cerita.');
  } finally {
    saving.value = false;
  }
}

async function confirmDelete() {
  const target = deleteTarget.value;
  if (!target) return;
  try {
    await api.deleteStory(target.id);
    items.value = items.value.filter((i) => i.id !== target.id);
    siteStore.markMutated();
    deleteTarget.value = null;
    toast.success(`"${target.title}" dihapus.`);
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menghapus cerita.');
  }
}

onMounted(loadItems);
</script>

<template>
  <div class="space-y-6 min-w-0">
    <UiCard class="p-4 flex items-center justify-between gap-4">
      <p class="text-xs text-white/55">{{ items.length }} cerita</p>
      <UiButton @click="openCreate">
        <Plus class="w-4 h-4" aria-hidden="true" />
        <span>Tulis Cerita</span>
      </UiButton>
    </UiCard>

    <UiCard v-if="loading" class="p-10 text-center text-sm text-white/50">Memuat cerita...</UiCard>
    <UiCard v-else-if="!items.length" class="p-10 text-center text-sm text-white/50">Belum ada cerita.</UiCard>

    <ul v-else class="space-y-3">
      <li v-for="item in items" :key="item.id">
        <UiCard class="p-3 flex items-center gap-3">
          <img :src="thumbUrl(item.cover_url)" @error="useOriginal($event, item.cover_url)" alt="" loading="lazy" class="w-24 aspect-video object-cover shrink-0" />
          <div class="min-w-0 flex-1">
            <p class="text-sm truncate">{{ item.title }}</p>
            <p class="text-[10px] uppercase tracking-wider text-white/45 truncate">
              {{ [formatDate(item.story_date), `${item.panel_count} panel`].filter(Boolean).join(' · ') }}
            </p>
          </div>
          <UiButton variant="outline" size="icon" :aria-label="`Edit ${item.title}`" @click="openEdit(item)">
            <Edit3 class="w-3.5 h-3.5" aria-hidden="true" />
          </UiButton>
          <UiButton
            variant="outline"
            size="icon"
            class="border-red-500/40 text-red-300"
            :aria-label="`Hapus ${item.title}`"
            @click="deleteTarget = item"
          >
            <Trash2 class="w-3.5 h-3.5" aria-hidden="true" />
          </UiButton>
        </UiCard>
      </li>
    </ul>

    <UiDialog
      v-model:open="editorOpen"
      persistent
      :title="editingId !== null ? 'Edit Cerita' : 'Tulis Cerita'"
      max-width-class="max-w-3xl"
    >
      <form class="space-y-4" @submit.prevent="handleSave">
        <div>
          <UiLabel for="story-title">Judul *</UiLabel>
          <UiInput id="story-title" v-model="form.title" type="text" required />
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <UiLabel for="story-date">Tanggal</UiLabel>
            <UiDatePicker id="story-date" v-model="form.story_date" />
          </div>
          <div>
            <UiLabel for="story-participants">Anggota Terlibat</UiLabel>
            <UiInput id="story-participants" v-model="form.participants" type="text" placeholder="Nama IC, Nama IC" />
          </div>
        </div>

        <div>
          <div class="flex items-center justify-between gap-2">
            <UiLabel for="story-narrative">Narasi Pembuka (Markdown, opsional)</UiLabel>
            <button
              type="button"
              class="text-[11px] uppercase tracking-wider text-gold hover:underline cursor-pointer"
              @click="showPreview = !showPreview"
            >
              {{ showPreview ? 'Edit' : 'Preview' }}
            </button>
          </div>
          <UiTextarea
            v-if="!showPreview"
            id="story-narrative"
            v-model="form.narrative"
            rows="5"
            class="font-mono text-xs"
            placeholder="## Malam di Pelabuhan&#10;Cerita dibuka ketika **Carlos** menerima kabar..."
          />
          <div
            v-else
            class="rounded-md bg-dark border border-white/15 p-4 max-h-60 overflow-y-auto prose prose-sm prose-invert prose-cartel max-w-none"
            v-html="previewHtml"
          />
        </div>

        <fieldset
          v-for="(panel, index) in form.panels"
          :key="panel.key"
          class="border border-white/10 p-3.5 space-y-3 min-w-0"
        >
          <legend class="px-1.5 text-[10px] tracking-[.2em] uppercase text-gold">Panel {{ index + 1 }}</legend>
          <ImageInput :id="`panel-img-${panel.key}`" v-model="panel.image_url" label="Screenshot *" />
          <div>
            <UiLabel :for="`panel-text-${panel.key}`">Dialog / chatlog</UiLabel>
            <UiTextarea
              :id="`panel-text-${panel.key}`"
              v-model="panel.text"
              rows="4"
              placeholder="/me membuka pintu gudang&#10;Carlos says: Semua aman?"
            />
          </div>
          <div class="flex justify-end gap-1.5">
            <UiButton variant="outline" size="icon" aria-label="Naikkan panel" :disabled="index === 0" @click="movePanel(index, -1)">
              <ArrowUp class="w-3.5 h-3.5" aria-hidden="true" />
            </UiButton>
            <UiButton
              variant="outline"
              size="icon"
              aria-label="Turunkan panel"
              :disabled="index === form.panels.length - 1"
              @click="movePanel(index, 1)"
            >
              <ArrowDown class="w-3.5 h-3.5" aria-hidden="true" />
            </UiButton>
            <UiButton
              variant="outline"
              size="icon"
              class="border-red-500/40 text-red-300"
              aria-label="Hapus panel"
              :disabled="form.panels.length === 1"
              @click="form.panels.splice(index, 1)"
            >
              <Trash2 class="w-3.5 h-3.5" aria-hidden="true" />
            </UiButton>
          </div>
        </fieldset>

        <UiButton variant="outline" class="w-full" @click="form.panels.push(newPanel())">
          <Plus class="w-4 h-4" aria-hidden="true" />
          <span>Tambah Panel</span>
        </UiButton>

        <div class="flex justify-end gap-2 pt-2">
          <UiButton variant="outline" @click="editorOpen = false">Batal</UiButton>
          <UiButton type="submit" :disabled="saving">{{ saving ? 'Menyimpan...' : 'Simpan' }}</UiButton>
        </div>
      </form>
    </UiDialog>

    <UiDialog
      :open="deleteTarget !== null"
      title="Hapus Cerita"
      max-width-class="max-w-md"
      @update:open="deleteTarget = null"
    >
      <p class="text-sm text-white/70">Hapus cerita "{{ deleteTarget?.title }}" beserta semua panelnya?</p>
      <div class="flex justify-end gap-2 mt-6">
        <UiButton variant="outline" @click="deleteTarget = null">Batal</UiButton>
        <UiButton class="bg-red-700 text-cream hover:bg-red-600" @click="confirmDelete">Hapus</UiButton>
      </div>
    </UiDialog>
  </div>
</template>
