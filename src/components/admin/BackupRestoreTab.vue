<script setup lang="ts">
import { computed, ref } from 'vue';
import { AlertTriangle, DatabaseBackup, Download, FileUp, Upload } from 'lucide-vue-next';
import { api } from '@/services/api';
import { useSiteStore } from '@/stores/siteStore';
import { useOrgStore } from '@/stores/orgStore';
import { useToastStore } from '@/stores/toastStore';
import UiButton from '@/components/ui/UiButton.vue';
import UiCard from '@/components/ui/UiCard.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiSelect, { type SelectOption } from '@/components/ui/UiSelect.vue';
import type { DatabaseBackupFile } from '@/types/content';

const siteStore = useSiteStore();
const orgStore = useOrgStore();
const toast = useToastStore();

const downloading = ref(false);
const restoring = ref(false);
const confirmOpen = ref(false);
const fileName = ref('');
const parsedBackup = ref<DatabaseBackupFile | null>(null);
const restoreMode = ref<'full' | 'content-only'>('full');
const parseError = ref('');

const modeOptions: SelectOption[] = [
  { value: 'full', label: 'Full Restore (Ganti Seluruh Tabel & Konten)' },
  { value: 'content-only', label: 'Konten, Tema & Rules Saja (Pertahankan Anggota/SSRP)' },
];

const backupSummary = computed(() => {
  const b = parsedBackup.value;
  if (!b?.data) return null;
  return {
    brand: b.sourceBrand || b.data.siteContent?.brand?.name || 'Unknown',
    exportedAt: b.exportedAt,
    divisions: b.data.divisions?.length ?? 0,
    ranks: b.data.ranks?.length ?? 0,
    members: b.data.members?.length ?? 0,
    gallery: b.data.gallery?.length ?? 0,
    stories: b.data.stories?.length ?? 0,
    applications: b.data.applications?.length ?? 0,
  };
});

async function handleDownloadBackup() {
  downloading.value = true;
  try {
    const backup = await api.getBackup();
    const json = JSON.stringify(backup, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `faction-backup-${stamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Backup database JSON berhasil diunduh.');
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal mengunduh backup database.');
  } finally {
    downloading.value = false;
  }
}

async function handleFileSelected(event: Event) {
  parseError.value = '';
  parsedBackup.value = null;
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  fileName.value = file.name;
  try {
    const text = await file.text();
    const json = JSON.parse(text) as DatabaseBackupFile;
    if (json?.schemaVersion !== 1 || !json?.data?.siteContent) {
      throw new Error('Format file bukan backup valid (schemaVersion 1 tidak ditemukan).');
    }
    parsedBackup.value = json;
  } catch (err) {
    parseError.value = err instanceof Error ? err.message : 'File JSON tidak dapat dibaca.';
  } finally {
    input.value = '';
  }
}

async function executeRestore() {
  if (!parsedBackup.value) return;
  restoring.value = true;
  try {
    const result = await api.restoreBackup(parsedBackup.value, restoreMode.value);
    siteStore.markMutated();
    await Promise.all([siteStore.loadFreshContent(true), orgStore.ensureLoaded(true)]);
    confirmOpen.value = false;
    parsedBackup.value = null;
    fileName.value = '';
    toast.success(
      result.mode === 'content-only'
        ? 'Konten, tema, dan rules berhasil di-restore.'
        : `Full restore selesai (${result.counts.members} anggota, ${result.counts.stories} SSRP, ${result.counts.gallery} foto).`
    );
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal me-restore database.');
  } finally {
    restoring.value = false;
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Export Card -->
    <UiCard class="p-6 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <h2 class="font-heading text-2xl uppercase text-gold flex items-center gap-2">
            <DatabaseBackup class="w-5 h-5" aria-hidden="true" />
            <span>Export / Backup Database (.json)</span>
          </h2>
          <p class="text-xs text-white/60 leading-relaxed max-w-2xl">
            Unduh salinan lengkap seluruh isi database (konten, warna tema, rules, divisi, jabatan, anggota, galeri, SSRP, dan data pelamar) dalam satu file JSON. Cocok dipakai saat pindah project/domain Vercel, migrasi gangster, atau cadangan berkala.
          </p>
        </div>

        <UiButton class="shrink-0" :disabled="downloading" @click="handleDownloadBackup">
          <Download class="w-4 h-4" aria-hidden="true" />
          <span>{{ downloading ? 'Menyiapkan...' : 'Download Full Backup' }}</span>
        </UiButton>
      </div>

      <div class="border border-gold/25 bg-dark/50 rounded-md p-4 text-xs text-white/70 space-y-1.5">
        <p class="font-bold uppercase tracking-wider text-gold">Catatan Migrasi Domain / Gangster:</p>
        <ul class="list-disc pl-4 space-y-1">
          <li>Jika project Vercel baru masih memakai <strong>DATABASE_URL</strong> &amp; <strong>BLOB_READ_WRITE_TOKEN</strong> yang sama, semua data dan foto otomatis langsung aktif tanpa restore.</li>
          <li>Jika berpindah ke database baru atau ingin rebrand sambil menyimpan cadangan data lama, export JSON terlebih dahulu lalu lakukan Restore di project tujuan.</li>
        </ul>
      </div>
    </UiCard>

    <!-- Import / Restore Card -->
    <UiCard class="p-6 space-y-5">
      <div class="border-b border-white/10 pb-3">
        <h2 class="font-heading text-2xl uppercase text-gold flex items-center gap-2">
          <FileUp class="w-5 h-5" aria-hidden="true" />
          <span>Import / Restore Database</span>
        </h2>
        <p class="text-xs text-white/55 mt-1">
          Pilih file JSON hasil export sebelumnya, periksa ringkasan isinya, lalu konfirmasi restore.
        </p>
      </div>

      <div class="grid sm:grid-cols-2 gap-4 items-end">
        <div>
          <label class="block text-xs font-medium uppercase tracking-wider text-white/65 mb-2">
            Pilih File Backup (.json)
          </label>
          <label
            class="flex items-center justify-center gap-2 border border-dashed border-gold/50 hover:border-gold bg-dark/50 rounded-md px-4 py-3 text-xs text-cream cursor-pointer transition"
          >
            <Upload class="w-4 h-4 text-gold" aria-hidden="true" />
            <span class="truncate">{{ fileName || 'Klik untuk memilih file .json' }}</span>
            <input type="file" accept="application/json,.json" class="sr-only" @change="handleFileSelected" />
          </label>
        </div>

        <div>
          <label class="block text-xs font-medium uppercase tracking-wider text-white/65 mb-2">
            Mode Restore
          </label>
          <UiSelect v-model="restoreMode" :options="modeOptions" />
        </div>
      </div>

      <p v-if="parseError" role="alert" class="border border-red-500/40 bg-red-950/30 px-4 py-3 text-xs text-red-300 rounded-md">
        {{ parseError }}
      </p>

      <div v-if="backupSummary" class="border border-white/10 bg-dark/50 rounded-md p-4 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-gold">Preview Isi Backup</p>
            <p class="text-[11px] text-white/50">
              Brand sumber: <strong class="text-cream">{{ backupSummary.brand }}</strong> · Diekspor:
              {{ new Date(backupSummary.exportedAt).toLocaleString('id-ID') }}
            </p>
          </div>

          <UiButton
            :variant="restoreMode === 'full' ? 'destructive' : 'default'"
            size="sm"
            @click="confirmOpen = true"
          >
            Mulai Restore
          </UiButton>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center text-xs">
          <div class="border border-white/10 bg-surface p-2.5 rounded">
            <span class="block text-[10px] uppercase text-white/45">Divisi</span>
            <strong class="text-lg font-heading text-cream">{{ backupSummary.divisions }}</strong>
          </div>
          <div class="border border-white/10 bg-surface p-2.5 rounded">
            <span class="block text-[10px] uppercase text-white/45">Jabatan</span>
            <strong class="text-lg font-heading text-cream">{{ backupSummary.ranks }}</strong>
          </div>
          <div class="border border-white/10 bg-surface p-2.5 rounded">
            <span class="block text-[10px] uppercase text-white/45">Anggota</span>
            <strong class="text-lg font-heading text-cream">{{ backupSummary.members }}</strong>
          </div>
          <div class="border border-white/10 bg-surface p-2.5 rounded">
            <span class="block text-[10px] uppercase text-white/45">Galeri</span>
            <strong class="text-lg font-heading text-cream">{{ backupSummary.gallery }}</strong>
          </div>
          <div class="border border-white/10 bg-surface p-2.5 rounded">
            <span class="block text-[10px] uppercase text-white/45">SSRP</span>
            <strong class="text-lg font-heading text-cream">{{ backupSummary.stories }}</strong>
          </div>
          <div class="border border-white/10 bg-surface p-2.5 rounded">
            <span class="block text-[10px] uppercase text-white/45">Pelamar</span>
            <strong class="text-lg font-heading text-cream">{{ backupSummary.applications }}</strong>
          </div>
        </div>
      </div>
    </UiCard>

    <!-- Confirm Dialog -->
    <UiDialog v-model:open="confirmOpen" title="Konfirmasi Restore Database">
      <div class="space-y-3 text-sm text-white/75">
        <div class="flex items-start gap-2.5 border border-amber-500/40 bg-amber-950/30 p-3 rounded text-xs text-amber-200">
          <AlertTriangle class="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p v-if="restoreMode === 'full'">
            Mode <strong>Full Restore</strong> akan menghapus dan mengganti seluruh data tabel saat ini dengan isi file backup. Pastikan Anda sudah mengunduh backup kondisi terbaru bila diperlukan.
          </p>
          <p v-else>
            Mode <strong>Konten, Tema &amp; Rules Saja</strong> hanya menimpa pengaturan tampilan/teks (`site_content`), sedangkan data Anggota, Divisi, Galeri, SSRP, dan Pelamar tetap dipertahankan.
          </p>
        </div>
      </div>

      <div class="flex justify-end gap-2 mt-5">
        <UiButton variant="outline" size="sm" :disabled="restoring" @click="confirmOpen = false">Batal</UiButton>
        <UiButton
          :variant="restoreMode === 'full' ? 'destructive' : 'default'"
          size="sm"
          :disabled="restoring"
          @click="executeRestore"
        >
          {{ restoring ? 'Memproses...' : 'Ya, Jalankan Restore' }}
        </UiButton>
      </div>
    </UiDialog>
  </div>
</template>
