<script setup lang="ts">
import { ref } from 'vue';
import { Link2, Loader2, Upload } from 'lucide-vue-next';
import { api } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';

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
const fileInput = ref<HTMLInputElement | null>(null);

async function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  uploading.value = true;
  try {
    const res = await api.uploadImage(file, props.modelValue);
    emit('update:modelValue', res.url);
    toast.success(
      res.storage === 'vercel-blob'
        ? 'Gambar diunggah ke Vercel Blob Storage.'
        : res.storage === 'docker-volume'
          ? 'Gambar diunggah ke storage server.'
          : 'Gambar berhasil diproses (mode lokal).'
    );
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
  } finally {
    uploading.value = false;
    input.value = '';
  }
}
</script>

<template>
  <div class="space-y-2.5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <label :for="id" class="block text-[10px] tracking-[.2em] uppercase text-white/65">
        {{ label }}
      </label>

      <div class="inline-flex border border-white/15 bg-dark text-[10px] uppercase tracking-wider">
        <button
          type="button"
          :class="[
            'px-2.5 py-1 flex items-center gap-1 cursor-pointer transition',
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
            'px-2.5 py-1 flex items-center gap-1 cursor-pointer transition',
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
      <div class="w-20 h-20 bg-dark border border-white/10 shrink-0 overflow-hidden">
        <img
          v-if="modelValue"
          :src="modelValue"
          :alt="label"
          class="w-full h-full object-cover"
        />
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
          <button
            type="button"
            :disabled="uploading"
            class="inline-flex items-center gap-2 border border-gold/60 hover:bg-gold hover:text-dark text-gold px-4 py-2.5 text-[11px] uppercase tracking-wider transition disabled:opacity-50 cursor-pointer"
            @click="fileInput?.click()"
          >
            <Loader2 v-if="uploading" class="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            <Upload v-else class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ uploading ? 'Mengunggah...' : 'Pilih & Upload Gambar' }}</span>
          </button>
          <p class="text-[10px] text-white/40 truncate">
            JPG/PNG/WebP/AVIF (otomatis dikompres ke WebP, maks 4 MB)
          </p>
        </div>

        <div v-else>
          <input
            :id="id"
            :value="modelValue"
            type="url"
            placeholder="https://..."
            class="w-full bg-dark border border-white/15 focus:border-gold px-3.5 py-2.5 text-xs text-cream placeholder:text-white/30"
            @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
          />
          <p class="text-[10px] text-white/40 mt-1.5">
            Tempel URL gambar eksternal atau URL hasil upload Vercel Blob.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
