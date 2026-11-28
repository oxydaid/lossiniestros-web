<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Award, Edit3, Layers, Plus, Trash2 } from 'lucide-vue-next';
import { api } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';
import UiBadge from '@/components/ui/UiBadge.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiCard from '@/components/ui/UiCard.vue';
import UiDialog from '@/components/ui/UiDialog.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiLabel from '@/components/ui/UiLabel.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import type { DivisionItem, RankItem } from '@/types/content';

const toast = useToastStore();

const divisions = ref<DivisionItem[]>([]);
const ranks = ref<RankItem[]>([]);
const loading = ref(true);

// Division modal state
const divModalOpen = ref(false);
const editingDivId = ref<number | null>(null);
const divSaving = ref(false);
const divForm = ref({ name: '', description: '', display_order: 10 });

// Rank modal state
const rankModalOpen = ref(false);
const editingRankId = ref<number | null>(null);
const rankSaving = ref(false);
const rankForm = ref({ name: '', hierarchy_level: 10, description: '' });

// Delete confirmation
const deleteState = ref<{ kind: 'division' | 'rank'; id: number; name: string } | null>(null);

async function loadAll() {
  loading.value = true;
  try {
    const [dRes, rRes] = await Promise.all([api.getDivisions(), api.getRanks()]);
    divisions.value = dRes.items;
    ranks.value = rRes.items;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal memuat data divisi & jabatan.');
  } finally {
    loading.value = false;
  }
}

function openCreateDivision() {
  editingDivId.value = null;
  divForm.value = { name: '', description: '', display_order: divisions.value.length + 1 };
  divModalOpen.value = true;
}

function openEditDivision(d: DivisionItem) {
  editingDivId.value = d.id;
  divForm.value = { name: d.name, description: d.description, display_order: d.display_order };
  divModalOpen.value = true;
}

async function saveDivision() {
  divSaving.value = true;
  try {
    if (editingDivId.value !== null) {
      const updated = await api.updateDivision(editingDivId.value, divForm.value);
      divisions.value = divisions.value
        .map((d) => (d.id === updated.id ? updated : d))
        .sort((a, b) => a.display_order - b.display_order || a.id - b.id);
      toast.success(`Divisi "${updated.name}" diperbarui.`);
    } else {
      const created = await api.createDivision(divForm.value);
      divisions.value = [...divisions.value, created].sort(
        (a, b) => a.display_order - b.display_order || a.id - b.id
      );
      toast.success(`Divisi "${created.name}" ditambahkan.`);
    }
    divModalOpen.value = false;
    await loadAll();
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menyimpan divisi.');
  } finally {
    divSaving.value = false;
  }
}

function openCreateRank() {
  editingRankId.value = null;
  rankForm.value = { name: '', hierarchy_level: ranks.value.length + 1, description: '' };
  rankModalOpen.value = true;
}

function openEditRank(r: RankItem) {
  editingRankId.value = r.id;
  rankForm.value = { name: r.name, hierarchy_level: r.hierarchy_level, description: r.description };
  rankModalOpen.value = true;
}

async function saveRank() {
  rankSaving.value = true;
  try {
    if (editingRankId.value !== null) {
      const updated = await api.updateRank(editingRankId.value, rankForm.value);
      ranks.value = ranks.value
        .map((r) => (r.id === updated.id ? updated : r))
        .sort((a, b) => a.hierarchy_level - b.hierarchy_level || a.id - b.id);
      toast.success(`Jabatan "${updated.name}" diperbarui.`);
    } else {
      const created = await api.createRank(rankForm.value);
      ranks.value = [...ranks.value, created].sort(
        (a, b) => a.hierarchy_level - b.hierarchy_level || a.id - b.id
      );
      toast.success(`Jabatan "${created.name}" ditambahkan.`);
    }
    rankModalOpen.value = false;
    await loadAll();
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menyimpan jabatan.');
  } finally {
    rankSaving.value = false;
  }
}

async function confirmDelete() {
  if (!deleteState.value) return;
  const target = deleteState.value;
  try {
    if (target.kind === 'division') {
      await api.deleteDivision(target.id);
      divisions.value = divisions.value.filter((d) => d.id !== target.id);
      toast.success(`Divisi "${target.name}" dihapus.`);
    } else {
      await api.deleteRank(target.id);
      ranks.value = ranks.value.filter((r) => r.id !== target.id);
      toast.success(`Jabatan "${target.name}" dihapus.`);
    }
    deleteState.value = null;
    await loadAll();
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menghapus data.');
  }
}

onMounted(loadAll);
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 min-w-0">
    <!-- DIVISIONS CARD -->
    <UiCard class="p-4 sm:p-6 flex flex-col min-w-0 overflow-hidden">
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-white/10 pb-4 mb-5">
        <div class="min-w-0">
          <h2 class="font-heading text-2xl uppercase text-gold flex items-center gap-2">
            <Layers class="w-5 h-5 shrink-0" aria-hidden="true" />
            <span class="truncate">Divisi Kartel</span>
          </h2>
          <p class="text-xs text-white/50 mt-1 break-words">
            Daftar divisi dipakai di form anggota &amp; filter halaman anggota.
          </p>
        </div>

        <UiButton size="sm" class="self-start sm:self-auto shrink-0" @click="openCreateDivision">
          <Plus class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tambah</span>
        </UiButton>
      </div>

      <div v-if="loading" class="py-10 text-center text-xs text-white/45">Memuat divisi...</div>

      <div v-else class="space-y-3 min-w-0">
        <div
          v-for="div in divisions"
          :key="div.id"
          class="rounded-md border border-white/10 bg-dark/50 p-3.5 sm:p-4 flex items-start justify-between gap-3 hover:border-gold/40 transition min-w-0"
        >
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2 min-w-0">
              <UiBadge variant="muted" class="shrink-0">#{{ div.display_order }}</UiBadge>
              <h3 class="font-semibold text-sm text-cream break-words">{{ div.name }}</h3>
            </div>
            <p class="text-xs text-white/50 mt-1.5 leading-relaxed break-words">
              {{ div.description || 'Belum ada deskripsi divisi.' }}
            </p>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <UiButton
              variant="outline"
              size="icon"
              :aria-label="`Edit divisi ${div.name}`"
              @click="openEditDivision(div)"
            >
              <Edit3 class="w-3.5 h-3.5" />
            </UiButton>
            <UiButton
              variant="outline"
              size="icon"
              class="hover:border-red-500 hover:text-red-400"
              :aria-label="`Hapus divisi ${div.name}`"
              @click="deleteState = { kind: 'division', id: div.id, name: div.name }"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </UiButton>
          </div>
        </div>
      </div>
    </UiCard>

    <!-- RANKS CARD -->
    <UiCard class="p-4 sm:p-6 flex flex-col min-w-0 overflow-hidden">
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-white/10 pb-4 mb-5">
        <div class="min-w-0">
          <h2 class="font-heading text-2xl uppercase text-gold flex items-center gap-2">
            <Award class="w-5 h-5 shrink-0" aria-hidden="true" />
            <span class="truncate">Jabatan / Rank</span>
          </h2>
          <p class="text-xs text-white/50 mt-1 break-words">
            Hierarki pangkat dalam kartel untuk dropdown manajemen anggota.
          </p>
        </div>

        <UiButton size="sm" class="self-start sm:self-auto shrink-0" @click="openCreateRank">
          <Plus class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tambah</span>
        </UiButton>
      </div>

      <div v-if="loading" class="py-10 text-center text-xs text-white/45">Memuat jabatan...</div>

      <div v-else class="space-y-3 min-w-0">
        <div
          v-for="rank in ranks"
          :key="rank.id"
          class="rounded-md border border-white/10 bg-dark/50 p-3.5 sm:p-4 flex items-start justify-between gap-3 hover:border-gold/40 transition min-w-0"
        >
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2 min-w-0">
              <UiBadge variant="gold" class="shrink-0">Tier {{ rank.hierarchy_level }}</UiBadge>
              <h3 class="font-heading text-xl uppercase text-cream break-words">{{ rank.name }}</h3>
            </div>
            <p class="text-xs text-white/50 mt-1.5 leading-relaxed break-words">
              {{ rank.description || 'Belum ada deskripsi jabatan.' }}
            </p>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <UiButton
              variant="outline"
              size="icon"
              :aria-label="`Edit jabatan ${rank.name}`"
              @click="openEditRank(rank)"
            >
              <Edit3 class="w-3.5 h-3.5" />
            </UiButton>
            <UiButton
              variant="outline"
              size="icon"
              class="hover:border-red-500 hover:text-red-400"
              :aria-label="`Hapus jabatan ${rank.name}`"
              @click="deleteState = { kind: 'rank', id: rank.id, name: rank.name }"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </UiButton>
          </div>
        </div>
      </div>
    </UiCard>

    <!-- Division Modal -->
    <UiDialog
      v-model:open="divModalOpen"
      :title="editingDivId !== null ? 'Edit Divisi' : 'Tambah Divisi'"
      max-width-class="max-w-md"
    >
      <form class="space-y-4" @submit.prevent="saveDivision">
        <div>
          <UiLabel>Nama Divisi *</UiLabel>
          <UiInput v-model="divForm.name" required type="text" placeholder="Contoh: Tactical Operations" />
        </div>
        <div>
          <UiLabel>Urutan Tampil</UiLabel>
          <UiInput
            :model-value="divForm.display_order"
            type="number"
            min="1"
            @update:model-value="(v) => (divForm.display_order = Number(v) || 1)"
          />
        </div>
        <div>
          <UiLabel>Deskripsi</UiLabel>
          <UiTextarea v-model="divForm.description" rows="3" placeholder="Tugas utama divisi..." />
        </div>
        <div class="flex justify-end gap-2.5 pt-3 border-t border-white/10">
          <UiButton variant="outline" @click="divModalOpen = false">Batal</UiButton>
          <UiButton type="submit" :disabled="divSaving">
            {{ divSaving ? 'Menyimpan...' : 'Simpan Divisi' }}
          </UiButton>
        </div>
      </form>
    </UiDialog>

    <!-- Rank Modal -->
    <UiDialog
      v-model:open="rankModalOpen"
      :title="editingRankId !== null ? 'Edit Jabatan' : 'Tambah Jabatan'"
      max-width-class="max-w-md"
    >
      <form class="space-y-4" @submit.prevent="saveRank">
        <div>
          <UiLabel>Nama Jabatan *</UiLabel>
          <UiInput v-model="rankForm.name" required type="text" placeholder="Contoh: Sicario" />
        </div>
        <div>
          <UiLabel>Level Hierarki (1 = Tertinggi)</UiLabel>
          <UiInput
            :model-value="rankForm.hierarchy_level"
            type="number"
            min="1"
            @update:model-value="(v) => (rankForm.hierarchy_level = Number(v) || 1)"
          />
        </div>
        <div>
          <UiLabel>Deskripsi</UiLabel>
          <UiTextarea v-model="rankForm.description" rows="3" placeholder="Wewenang & peran jabatan..." />
        </div>
        <div class="flex justify-end gap-2.5 pt-3 border-t border-white/10">
          <UiButton variant="outline" @click="rankModalOpen = false">Batal</UiButton>
          <UiButton type="submit" :disabled="rankSaving">
            {{ rankSaving ? 'Menyimpan...' : 'Simpan Jabatan' }}
          </UiButton>
        </div>
      </form>
    </UiDialog>

    <!-- Delete Confirm Modal -->
    <UiDialog
      :open="Boolean(deleteState)"
      title="Konfirmasi Hapus"
      title-class="text-red-400"
      max-width-class="max-w-md"
      panel-class="border-red-500/40"
      @update:open="(v) => { if (!v) deleteState = null; }"
    >
      <p class="text-sm text-white/75">
        Yakin ingin menghapus {{ deleteState?.kind === 'division' ? 'divisi' : 'jabatan' }}
        <strong>{{ deleteState?.name }}</strong>?
      </p>
      <div class="flex justify-end gap-2.5 mt-6">
        <UiButton variant="outline" @click="deleteState = null">Batal</UiButton>
        <UiButton variant="destructive" @click="confirmDelete">Hapus</UiButton>
      </div>
    </UiDialog>
  </div>
</template>
