<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RefreshCw, Trash2, UserCheck } from 'lucide-vue-next';
import { api } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';
import { formatDate } from '@/utils/date';
import UiBadge from '@/components/ui/UiBadge.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiCard from '@/components/ui/UiCard.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiLabel from '@/components/ui/UiLabel.vue';
import UiSelect, { type SelectOption } from '@/components/ui/UiSelect.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import type { RecruitmentApplication, RecruitmentStatus } from '@/types/content';

const toast = useToastStore();

const items = ref<RecruitmentApplication[]>([]);
const loading = ref(true);
const statusFilter = ref<string>('ALL');

const detailOpen = ref(false);
const selected = ref<RecruitmentApplication | null>(null);
const editStatus = ref<RecruitmentStatus>('pending');
const editNotes = ref('');
const saving = ref(false);

const deleteOpen = ref(false);
const deletingTarget = ref<RecruitmentApplication | null>(null);

const filterOptions: SelectOption[] = [
  { value: 'ALL', label: 'Semua Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'interview', label: 'Interview' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
];

const statusOptions: SelectOption[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'interview', label: 'Interview' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
];

const stats = computed(() => ({
  total: items.value.length,
  pending: items.value.filter((i) => i.status === 'pending').length,
  interview: items.value.filter((i) => i.status === 'interview').length,
  accepted: items.value.filter((i) => i.status === 'accepted').length,
}));

function badgeVariant(status: RecruitmentStatus): 'warning' | 'gold' | 'success' | 'danger' {
  if (status === 'accepted') return 'success';
  if (status === 'interview') return 'gold';
  if (status === 'rejected') return 'danger';
  return 'warning';
}

async function fetchList() {
  loading.value = true;
  try {
    const res = await api.getApplications(statusFilter.value);
    items.value = res.items;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal memuat daftar pelamar.');
  } finally {
    loading.value = false;
  }
}

watch(statusFilter, () => {
  fetchList();
});

function openDetail(app: RecruitmentApplication) {
  selected.value = app;
  editStatus.value = app.status;
  editNotes.value = app.admin_notes;
  detailOpen.value = true;
}

async function saveDetail() {
  if (!selected.value) return;
  saving.value = true;
  try {
    const updated = await api.updateApplication(selected.value.id, {
      status: editStatus.value,
      admin_notes: editNotes.value.trim(),
    });
    const idx = items.value.findIndex((i) => i.id === updated.id);
    if (idx !== -1) items.value[idx] = updated;
    detailOpen.value = false;
    toast.success(`Status ${updated.ic_name} diperbarui.`);
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal memperbarui status.');
  } finally {
    saving.value = false;
  }
}

function askDelete(app: RecruitmentApplication) {
  deletingTarget.value = app;
  deleteOpen.value = true;
}

async function confirmDelete() {
  if (!deletingTarget.value) return;
  try {
    await api.deleteApplication(deletingTarget.value.id);
    items.value = items.value.filter((i) => i.id !== deletingTarget.value!.id);
    deleteOpen.value = false;
    toast.success('Data lamaran dihapus.');
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menghapus lamaran.');
  }
}

onMounted(fetchList);
</script>

<template>
  <div class="space-y-5">
    <!-- Toolbar & Stats -->
    <UiCard class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-3">
        <div class="w-44">
          <UiSelect v-model="statusFilter" :options="filterOptions" placeholder="Filter Status" />
        </div>
        <div class="flex flex-wrap gap-2 text-[11px] text-white/60">
          <span class="border border-white/10 px-2.5 py-1 rounded">Total: <strong class="text-cream">{{ stats.total }}</strong></span>
          <span class="border border-white/10 px-2.5 py-1 rounded">Pending: <strong class="text-amber-300">{{ stats.pending }}</strong></span>
          <span class="border border-white/10 px-2.5 py-1 rounded">Interview: <strong class="text-gold">{{ stats.interview }}</strong></span>
          <span class="border border-white/10 px-2.5 py-1 rounded">Accepted: <strong class="text-emerald-300">{{ stats.accepted }}</strong></span>
        </div>
      </div>

      <UiButton variant="outline" size="sm" :disabled="loading" @click="fetchList">
        <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" aria-hidden="true" />
        <span>Refresh</span>
      </UiButton>
    </UiCard>

    <p v-if="loading" class="text-sm text-white/50 py-8 text-center">Memuat daftar pelamar...</p>
    <UiCard v-else-if="!items.length" class="p-8 text-center text-sm text-white/50">
      Belum ada lamaran masuk untuk filter ini.
    </UiCard>

    <div v-else class="grid gap-3">
      <UiCard
        v-for="app in items"
        :key="app.id"
        class="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-gold/40 transition"
      >
        <div class="space-y-1.5 min-w-0">
          <div class="flex flex-wrap items-center gap-2.5">
            <h3 class="font-heading text-xl uppercase text-cream truncate">{{ app.ic_name }}</h3>
            <UiBadge :variant="badgeVariant(app.status)">{{ app.status }}</UiBadge>
            <span class="text-xs text-gold font-mono">{{ app.discord_tag }}</span>
            <span v-if="app.ooc_age" class="text-[11px] text-white/45">{{ app.ooc_age }} th</span>
          </div>
          <p class="text-xs text-white/70 line-clamp-2">{{ app.reason }}</p>
          <p class="text-[11px] text-white/45 flex flex-wrap gap-3">
            <span v-if="app.active_hours">Aktif: {{ app.active_hours }}</span>
            <span v-if="app.created_at">Dikirim: {{ formatDate(app.created_at.slice(0, 10)) }}</span>
            <span v-if="app.admin_notes" class="text-gold/80">Catatan: {{ app.admin_notes }}</span>
          </p>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <UiButton variant="outline" size="sm" @click="openDetail(app)">
            <UserCheck class="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tinjau</span>
          </UiButton>
          <UiButton
            variant="outline"
            size="icon"
            class="text-red-400 hover:border-red-500 hover:text-red-300"
            aria-label="Hapus lamaran"
            @click="askDelete(app)"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </UiButton>
        </div>
      </UiCard>
    </div>

    <!-- Detail & Status Modal -->
    <UiDialog v-model:open="detailOpen" :title="selected ? `Lamaran: ${selected.ic_name}` : 'Detail Lamaran'">
      <div v-if="selected" class="space-y-4">
        <div class="grid sm:grid-cols-2 gap-3 text-xs bg-dark/50 border border-white/10 p-3.5 rounded-md">
          <div>
            <span class="text-white/45 uppercase tracking-wider block">Discord</span>
            <span class="text-gold font-mono">{{ selected.discord_tag }}</span>
          </div>
          <div>
            <span class="text-white/45 uppercase tracking-wider block">Umur OOC</span>
            <span class="text-cream">{{ selected.ooc_age ?? '-' }}</span>
          </div>
          <div class="sm:col-span-2">
            <span class="text-white/45 uppercase tracking-wider block">Jam Aktif</span>
            <span class="text-cream">{{ selected.active_hours || '-' }}</span>
          </div>
          <div class="sm:col-span-2">
            <span class="text-white/45 uppercase tracking-wider block">Pengalaman RP</span>
            <p class="text-cream/85 whitespace-pre-line mt-0.5">{{ selected.rp_experience || '-' }}</p>
          </div>
          <div class="sm:col-span-2">
            <span class="text-white/45 uppercase tracking-wider block">Alasan Bergabung</span>
            <p class="text-cream/90 whitespace-pre-line mt-0.5">{{ selected.reason }}</p>
          </div>
        </div>

        <div class="space-y-3">
          <div>
            <UiLabel>Status Pelamar</UiLabel>
            <UiSelect v-model="editStatus" :options="statusOptions" />
          </div>
          <div>
            <UiLabel>Catatan Admin / Pewawancara</UiLabel>
            <UiTextarea v-model="editNotes" rows="2" placeholder="Hasil interview, jadwal tes, atau alasan..." />
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <UiButton variant="outline" size="sm" @click="detailOpen = false">Batal</UiButton>
          <UiButton size="sm" :disabled="saving" @click="saveDetail">
            {{ saving ? 'Menyimpan...' : 'Simpan Status' }}
          </UiButton>
        </div>
      </div>
    </UiDialog>

    <!-- Delete Confirm Modal -->
    <UiDialog v-model:open="deleteOpen" title="Hapus Lamaran?">
      <p class="text-sm text-white/75">
        Hapus lamaran atas nama <strong class="text-cream">{{ deletingTarget?.ic_name }}</strong>? Tindakan ini tidak dapat dibatalkan.
      </p>
      <div class="flex justify-end gap-2 mt-5">
        <UiButton variant="outline" size="sm" @click="deleteOpen = false">Batal</UiButton>
        <UiButton variant="destructive" size="sm" @click="confirmDelete">Hapus</UiButton>
      </div>
    </UiDialog>
  </div>
</template>
