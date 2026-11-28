<script setup lang="ts">
import { ref } from 'vue';
import { Link2, Loader2, Trash2, Upload } from 'lucide-vue-next';
import { api } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';
import UiButton from '@/components/ui/UiButton.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiLabel from '@/components/ui/UiLabel.vue';

const props = defineProps<{
  modelValue: string;
  label: string;
  id?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const toast = useToastStore();
const mode = ref<'upload' | 'url'>('upload');
const uploading = ref(false);
const deleting = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

async function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  uploading.value = true;
  try {
    const res = await api.uploadImage(file, props.modelValue);
    emit('update:modelValue', res.url);
    const kb = Math.max(1, Math.round(res.compressedBytes / 1024));
    toast.success(
      res.storage === 'vercel-blob'
        ? `Gambar diunggah ke Vercel Blob (${kb} KB WebP).`
        : res.storage === 'docker-volume'
          ? `Gambar diunggah ke storage server (${kb} KB WebP).`
          : `Gambar berhasil diproses (${kb} KB WebP, mode lokal).`
    );
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
  } finally {
    uploading.value = false;
    input.value = '';
  }
}

async function handleClearImage() {
  const currentUrl = props.modelValue;
  if (!currentUrl) return;
  deleting.value = true;
  try {
    if (
      currentUrl.includes('.blob.vercel-storage.com') ||
      currentUrl.startsWith('/uploads/')
    ) {
      await api.deleteUploadedImage(currentUrl);
    }
    emit('update:modelValue', '');
    toast.success('Gambar dihapus dari field dan storage.');
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menghapus gambar.');
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="space-y-2.5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <UiLabel :for="id" class="mb-0">
        {{ label }}
      </UiLabel>

      <div class="inline-flex rounded-md border border-white/15 bg-dark p-0.5 text-[10px] uppercase tracking-wider">
        <button
          type="button"
          :class="[
            'rounded-sm px-2.5 py-1 flex items-center gap-1 cursor-pointer transition',
            mode === 'upload' ? 'bg-gold text-dark font-bold' : 'text-white/60 hover:text-cream',
          ]"
          @click="mode = 'upload'"
        >
          <Upload class="w-3 h-3" aria-hidden="true" />
          Upload
        </button>
        <button
          type="button"
          :class="[
            'rounded-sm px-2.5 py-1 flex items-center gap-1 cursor-pointer transition',
            mode === 'url' ? 'bg-gold text-dark font-bold' : 'text-white/60 hover:text-cream',
          ]"
          @click="mode = 'url'"
        >
          <Link2 class="w-3 h-3" aria-hidden="true" />
          URL
        </button>
      </div>
    </div>

    <div class="flex items-start gap-3">
      <div class="w-20 h-20 rounded-md bg-dark border border-white/10 shrink-0 overflow-hidden flex items-center justify-center">
        <img
          v-if="modelValue"
          :src="modelValue"
          :alt="label"
          class="w-full h-full object-cover"
        />
        <span v-else class="text-[9px] uppercase text-white/30">Kosong</span>
      </div>

      <div class="flex-1 min-w-0">
        <div v-if="mode === 'upload'" class="space-y-2">
          <input
            ref="fileInput"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            class="hidden"
            @change="handleFileChange"
          />
          <div class="flex flex-wrap items-center gap-2">
            <UiButton variant="outline" size="sm" :disabled="uploading || deleting" @click="fileInput?.click()">
              <Loader2 v-if="uploading" class="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <Upload v-else class="w-3.5 h-3.5" aria-hidden="true" />
              <span>{{ uploading ? 'Mengunggah...' : 'Pilih & Upload Gambar' }}</span>
            </UiButton>

            <UiButton
              v-if="modelValue"
              variant="outline"
              size="sm"
              class="border-red-500/40 text-red-300 hover:bg-red-950/50 hover:border-red-500"
              :disabled="uploading || deleting"
              @click="handleClearImage"
            >
              <Loader2 v-if="deleting" class="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <Trash2 v-else class="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hapus Gambar</span>
            </UiButton>
          </div>
          <p class="text-[10px] text-white/40 truncate">
            JPG/PNG/WebP/AVIF (konversi WebP &le; 500 KB, gambar lama otomatis dihapus)
          </p>
        </div>

        <div v-else class="space-y-1.5">
          <div class="flex items-center gap-2">
            <UiInput
              :id="id"
              :model-value="modelValue"
              type="url"
              placeholder="https://..."
              class="h-9 text-xs"
              @update:model-value="(v) => emit('update:modelValue', v)"
            />
            <UiButton
              v-if="modelValue"
              variant="outline"
              size="icon"
              class="shrink-0 border-red-500/40 text-red-300 hover:border-red-500"
              aria-label="Hapus URL gambar"
              :disabled="deleting"
              @click="handleClearImage"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </UiButton>
          </div>
          <p class="text-[10px] text-white/40">
            Tempel URL gambar eksternal atau URL hasil upload Vercel Blob.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
