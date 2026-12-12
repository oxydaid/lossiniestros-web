<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Edit3, Plus, Trash2 } from 'lucide-vue-next';
import { api } from '@/services/api';
import { formatDate } from '@/utils/date';
import { thumbUrl, useOriginal } from '@/utils/thumb';
import { useSiteStore } from '@/stores/siteStore';
import { useToastStore } from '@/stores/toastStore';
import ImageInput from '@/components/admin/ImageInput.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiCard from '@/components/ui/UiCard.vue';
import UiDatePicker from '@/components/ui/UiDatePicker.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiLabel from '@/components/ui/UiLabel.vue';
import type { GalleryItem, GalleryPayload } from '@/types/content';

const siteStore = useSiteStore();
const toast = useToastStore();

const items = ref<GalleryItem[]>([]);
const loading = ref(true);
const editorOpen = ref(false);
const editingId = ref<number | null>(null);
const saving = ref(false);
const deleteTarget = ref<GalleryItem | null>(null);

const emptyForm = (): GalleryPayload => ({ title: '', image_url: '', category: '', taken_at: '' });
const form = ref<GalleryPayload>(emptyForm());

const categories = computed(() => Array.from(new Set(items.value.map((i) => i.category).filter(Boolean))));

async function loadItems() {
  loading.value = true;
  try {
    const all: GalleryItem[] = [];
    for (let page = 1, totalPages = 1; page <= totalPages; page++) {
      const res = await api.getGallery({ page, limit: 200, fresh: true });
      all.push(...res.items);
      totalPages = res.totalPages;
    }
    items.value = all;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal memuat galeri.');
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingId.value = null;
  form.value = emptyForm();
  editorOpen.value = true;
}

function openEdit(item: GalleryItem) {
  editingId.value = item.id;
  const { id: _id, ...fields } = item;
  form.value = fields;
  editorOpen.value = true;
}

async function handleSave() {
  if (!form.value.image_url) {
    toast.error('Pilih atau tempel gambar terlebih dahulu.');
    return;
  }
  saving.value = true;
  try {
    if (editingId.value !== null) await api.updateGalleryItem(editingId.value, form.value);
    else await api.createGalleryItem(form.value);
    siteStore.markMutated();
    editorOpen.value = false;
    toast.success('Foto tersimpan.');
    await loadItems();
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menyimpan foto.');
  } finally {
    saving.value = false;
  }
}

async function confirmDelete() {
  const target = deleteTarget.value;
  if (!target) return;
  try {
    await api.deleteGalleryItem(target.id);
    items.value = items.value.filter((i) => i.id !== target.id);
    siteStore.markMutated();
    deleteTarget.value = null;
    toast.success(`"${target.title}" dihapus.`);
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menghapus foto.');
  }
}

onMounted(loadItems);
</script>

<template>
  <div class="space-y-6 min-w-0">
    <UiCard class="p-4 flex items-center justify-between gap-4">
      <p class="text-xs text-white/55">{{ items.length }} foto</p>
      <UiButton @click="openCreate">
        <Plus class="w-4 h-4" aria-hidden="true" />
        <span>Tambah Foto</span>
      </UiButton>
    </UiCard>

    <UiCard v-if="loading" class="p-10 text-center text-sm text-white/50">Memuat galeri...</UiCard>
    <UiCard v-else-if="!items.length" class="p-10 text-center text-sm text-white/50">Belum ada foto.</UiCard>

    <ul v-else class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <li v-for="item in items" :key="item.id">
        <UiCard class="overflow-hidden">
          <img :src="thumbUrl(item.image_url)" @error="useOriginal($event, item.image_url)" :alt="item.title" loading="lazy" class="w-full aspect-[4/3] object-cover" />
          <div class="p-3 flex items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="text-sm truncate">{{ item.title }}</p>
              <p class="text-[10px] uppercase tracking-wider text-white/45 truncate">
                {{ [item.category, formatDate(item.taken_at)].filter(Boolean).join(' · ') }}
              </p>
            </div>
            <div class="flex gap-1.5 shrink-0">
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
            </div>
          </div>
        </UiCard>
      </li>
    </ul>

    <UiDialog
      v-model:open="editorOpen"
      persistent
      :title="editingId !== null ? 'Edit Foto' : 'Tambah Foto'"
      max-width-class="max-w-xl"
    >
      <form class="space-y-4" @submit.prevent="handleSave">
        <ImageInput id="gallery-img" v-model="form.image_url" label="Foto *" />
        <div>
          <UiLabel for="gallery-title">Judul *</UiLabel>
          <UiInput id="gallery-title" v-model="form.title" type="text" required />
        </div>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <UiLabel for="gallery-category">Kategori</UiLabel>
            <UiInput
              id="gallery-category"
              v-model="form.category"
              type="text"
              list="gallery-categories"
              placeholder="Operasi, Meeting, Event..."
            />
            <datalist id="gallery-categories">
              <option v-for="c in categories" :key="c" :value="c" />
            </datalist>
          </div>
          <div>
            <UiLabel for="gallery-date">Tanggal</UiLabel>
            <UiDatePicker id="gallery-date" v-model="form.taken_at" />
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <UiButton variant="outline" @click="editorOpen = false">Batal</UiButton>
          <UiButton type="submit" :disabled="saving">{{ saving ? 'Menyimpan...' : 'Simpan' }}</UiButton>
        </div>
      </form>
    </UiDialog>

    <UiDialog
      :open="deleteTarget !== null"
      title="Hapus Foto"
      max-width-class="max-w-md"
      @update:open="deleteTarget = null"
    >
      <p class="text-sm text-white/70">Hapus "{{ deleteTarget?.title }}" dari galeri?</p>
      <div class="flex justify-end gap-2 mt-6">
        <UiButton variant="outline" @click="deleteTarget = null">Batal</UiButton>
        <UiButton class="bg-red-700 text-cream hover:bg-red-600" @click="confirmDelete">Hapus</UiButton>
      </div>
    </UiDialog>
  </div>
</template>
