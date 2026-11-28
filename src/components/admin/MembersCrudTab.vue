<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Dialog, DialogPanel, DialogTitle, TransitionRoot } from '@headlessui/vue';
import { Edit3, Plus, Search, Shield, Trash2, X } from 'lucide-vue-next';
import { api } from '@/services/api';
import { useSiteStore } from '@/stores/siteStore';
import { useToastStore } from '@/stores/toastStore';
import { renderSafeMarkdown } from '@/utils/markdown';
import ImageInput from '@/components/admin/ImageInput.vue';
import UiBadge from '@/components/ui/UiBadge.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiCard from '@/components/ui/UiCard.vue';
import UiInput from '@/components/ui/UiInput.vue';
import UiLabel from '@/components/ui/UiLabel.vue';
import UiSelect, { type SelectOption } from '@/components/ui/UiSelect.vue';
import UiSwitch from '@/components/ui/UiSwitch.vue';
import UiTextarea from '@/components/ui/UiTextarea.vue';
import type { DivisionItem, Member, MemberPayload, MemberStatus, RankItem } from '@/types/content';

const siteStore = useSiteStore();
const toast = useToastStore();

const members = ref<Member[]>([]);
const divisionList = ref<DivisionItem[]>([]);
const rankList = ref<RankItem[]>([]);
const loading = ref(true);
const search = ref('');

const editorOpen = ref(false);
const editingId = ref<number | null>(null);
const saving = ref(false);
const showBioPreview = ref(false);
const deleteTarget = ref<Member | null>(null);

const emptyForm = (): MemberPayload => ({
  ic_name: '',
  avatar_url:
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=85&w=700&auto=format&fit=crop',
  division: divisionList.value[0]?.name ?? 'Tactical Operations',
  rank: rankList.value[rankList.value.length - 1]?.name ?? 'Soldado',
  bio: '',
  is_high_command: false,
  display_order: 100,
  status: 'Active',
});

const form = ref<MemberPayload>(emptyForm());

const divisionOptions = computed<SelectOption[]>(() => {
  const opts: SelectOption[] = divisionList.value.map((d) => ({
    value: d.name,
    label: d.name,
    description: d.description || undefined,
  }));
  if (form.value.division && !opts.some((o) => o.value === form.value.division)) {
    opts.unshift({ value: form.value.division, label: form.value.division });
  }
  return opts;
});

const rankOptions = computed<SelectOption[]>(() => {
  const opts: SelectOption[] = rankList.value.map((r) => ({
    value: r.name,
    label: r.name,
    description: `Tier ${r.hierarchy_level}${r.description ? ` — ${r.description}` : ''}`,
  }));
  if (form.value.rank && !opts.some((o) => o.value === form.value.rank)) {
    opts.unshift({ value: form.value.rank, label: form.value.rank });
  }
  return opts;
});

const statusOptions: SelectOption[] = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Retired', label: 'Retired' },
];

const filteredMembers = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return members.value;
  return members.value.filter((m) =>
    `${m.ic_name} ${m.rank} ${m.division}`.toLowerCase().includes(q)
  );
});

const bioPreviewHtml = computed(() => renderSafeMarkdown(form.value.bio));

async function loadLookups() {
  try {
    const [dRes, rRes] = await Promise.all([api.getDivisions(), api.getRanks()]);
    divisionList.value = dRes.items;
    rankList.value = rRes.items;
  } catch (err) {
    console.warn('[MembersCrudTab] Failed to load divisions/ranks:', err);
  }
}

async function loadMembers() {
  loading.value = true;
  try {
    const [memRes] = await Promise.all([api.getMembers({ limit: 50, page: 1 }), loadLookups()]);
    members.value = memRes.items;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal memuat data member.');
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  loadLookups();
  editingId.value = null;
  form.value = emptyForm();
  showBioPreview.value = false;
  editorOpen.value = true;
}

function openEdit(member: Member) {
  loadLookups();
  editingId.value = member.id;
  form.value = {
    ic_name: member.ic_name,
    avatar_url: member.avatar_url,
    division: member.division,
    rank: member.rank,
    bio: member.bio,
    is_high_command: member.is_high_command,
    display_order: member.display_order,
    status: member.status as MemberStatus,
  };
  showBioPreview.value = false;
  editorOpen.value = true;
}

async function handleSaveMember() {
  saving.value = true;
  try {
    if (editingId.value !== null) {
      await api.updateMember(editingId.value, form.value);
      toast.success(`Data ${form.value.ic_name} berhasil diperbarui.`);
    } else {
      await api.createMember(form.value);
      toast.success(`${form.value.ic_name} berhasil ditambahkan.`);
    }
    editorOpen.value = false;
    await Promise.all([loadMembers(), siteStore.refreshHighCommand()]);
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menyimpan member.');
  } finally {
    saving.value = false;
  }
}

async function confirmDelete() {
  if (!deleteTarget.value) return;
  const target = deleteTarget.value;
  try {
    await api.deleteMember(target.id);
    toast.success(`${target.ic_name} dihapus dari daftar.`);
    deleteTarget.value = null;
    await Promise.all([loadMembers(), siteStore.refreshHighCommand()]);
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal menghapus member.');
  }
}

defineExpose({ reload: loadMembers });

onMounted(loadMembers);
</script>

<template>
  <div class="space-y-6">
    <!-- Top Bar -->
    <UiCard class="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="relative flex-1 max-w-md">
        <Search class="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
        <UiInput
          v-model="search"
          type="search"
          placeholder="Cari anggota berdasarkan nama IC, jabatan, divisi..."
          class="pl-10 text-xs"
        />
      </div>

      <UiButton @click="openCreate">
        <Plus class="w-4 h-4" aria-hidden="true" />
        <span>Tambah Anggota</span>
      </UiButton>
    </UiCard>

    <!-- Members Table / List -->
    <UiCard v-if="loading" class="p-10 text-center text-sm text-white/50">
      Memuat daftar anggota...
    </UiCard>

    <UiCard v-else class="overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-white/10 text-[10px] tracking-[.2em] uppercase text-gold bg-dark/40">
              <th class="py-3.5 px-4">Anggota</th>
              <th class="py-3.5 px-4">Divisi</th>
              <th class="py-3.5 px-4">Jabatan</th>
              <th class="py-3.5 px-4">Status</th>
              <th class="py-3.5 px-4">Urutan</th>
              <th class="py-3.5 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5 text-sm">
            <tr v-for="m in filteredMembers" :key="m.id" class="hover:bg-white/[0.02]">
              <td class="py-3 px-4">
                <div class="flex items-center gap-3">
                  <img
                    :src="m.avatar_url"
                    :alt="m.ic_name"
                    class="w-10 h-12 rounded-sm object-cover bg-dark border border-white/10 shrink-0"
                  />
                  <div>
                    <p class="font-semibold text-cream flex items-center gap-1.5">
                      <span>{{ m.ic_name }}</span>
                      <UiBadge v-if="m.is_high_command" variant="gold" title="High Command">
                        <Shield class="w-2.5 h-2.5" /> HC
                      </UiBadge>
                    </p>
                  </div>
                </div>
              </td>
              <td class="py-3 px-4 text-white/70 text-xs">{{ m.division }}</td>
              <td class="py-3 px-4 text-gold font-heading text-lg uppercase">{{ m.rank }}</td>
              <td class="py-3 px-4">
                <UiBadge
                  :variant="
                    m.status === 'Active' ? 'success' : m.status === 'Inactive' ? 'warning' : 'muted'
                  "
                >
                  {{ m.status }}
                </UiBadge>
              </td>
              <td class="py-3 px-4 text-xs text-white/50">{{ m.display_order }}</td>
              <td class="py-3 px-4 text-right">
                <div class="inline-flex items-center gap-1.5">
                  <UiButton
                    variant="outline"
                    size="icon"
                    :aria-label="`Edit ${m.ic_name}`"
                    @click="openEdit(m)"
                  >
                    <Edit3 class="w-3.5 h-3.5" />
                  </UiButton>
                  <UiButton
                    variant="outline"
                    size="icon"
                    class="hover:border-red-500 hover:text-red-400"
                    :aria-label="`Hapus ${m.ic_name}`"
                    @click="deleteTarget = m"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </UiButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UiCard>

    <!-- Create / Edit Member Modal -->
    <TransitionRoot appear :show="editorOpen" as="template">
      <Dialog as="div" class="relative z-50" @close="editorOpen = false">
        <div class="fixed inset-0 bg-black/80 backdrop-blur-sm" aria-hidden="true" />
        <div class="fixed inset-0 overflow-y-auto p-4 sm:p-6">
          <div class="flex min-h-full items-center justify-center">
            <DialogPanel class="w-full max-w-2xl rounded-lg bg-surface border border-gold/30 p-6 sm:p-8 shadow-2xl">
              <div class="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <DialogTitle as="h3" class="font-heading text-3xl uppercase text-gold">
                  {{ editingId !== null ? 'Edit Anggota' : 'Tambah Anggota Baru' }}
                </DialogTitle>
                <UiButton variant="ghost" size="icon" aria-label="Tutup form anggota" @click="editorOpen = false">
                  <X class="w-4 h-4" />
                </UiButton>
              </div>

              <form class="space-y-5" @submit.prevent="handleSaveMember">
                <div class="grid sm:grid-cols-2 gap-4">
                  <div>
                    <UiLabel for="member-ic-name">Nama IC *</UiLabel>
                    <UiInput
                      id="member-ic-name"
                      v-model="form.ic_name"
                      required
                      type="text"
                      placeholder="Contoh: Mateo Mendoza"
                    />
                  </div>

                  <div>
                    <UiLabel for="member-rank-select">Jabatan Kartel *</UiLabel>
                    <UiSelect
                      id="member-rank-select"
                      v-model="form.rank"
                      :options="rankOptions"
                      placeholder="Pilih Jabatan..."
                    />
                  </div>

                  <div>
                    <UiLabel for="member-division-select">Divisi *</UiLabel>
                    <UiSelect
                      id="member-division-select"
                      v-model="form.division"
                      :options="divisionOptions"
                      placeholder="Pilih Divisi..."
                    />
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <UiLabel for="member-status-select">Status</UiLabel>
                      <UiSelect
                        id="member-status-select"
                        :model-value="form.status"
                        :options="statusOptions"
                        @update:model-value="(v) => (form.status = v as MemberStatus)"
                      />
                    </div>
                    <div>
                      <UiLabel for="member-order">Urutan</UiLabel>
                      <UiInput
                        id="member-order"
                        :model-value="form.display_order"
                        type="number"
                        min="1"
                        @update:model-value="(v) => (form.display_order = Number(v) || 100)"
                      />
                    </div>
                  </div>
                </div>

                <div class="flex items-center justify-between gap-4 rounded-md bg-dark/50 border border-white/10 px-4 py-3">
                  <div>
                    <p class="text-xs font-medium text-cream">Tampilkan di High Command (Beranda)</p>
                    <p class="text-[11px] text-white/45">4 anggota High Command urutan teratas tampil di halaman utama.</p>
                  </div>
                  <UiSwitch v-model="form.is_high_command" />
                </div>

                <ImageInput id="member-avatar-input" v-model="form.avatar_url" label="Foto Karakter IC" />

                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <UiLabel class="mb-0">Keterangan / Biografi IC (Markdown)</UiLabel>
                    <button
                      type="button"
                      class="text-[11px] uppercase tracking-wider text-gold hover:underline cursor-pointer"
                      @click="showBioPreview = !showBioPreview"
                    >
                      {{ showBioPreview ? 'Mode Edit' : 'Preview Typography' }}
                    </button>
                  </div>

                  <UiTextarea
                    v-if="!showBioPreview"
                    v-model="form.bio"
                    rows="5"
                    placeholder="Tulis biografi IC dengan Markdown (**bold**, *italic*, ### heading, > quote, - list)..."
                    class="font-mono text-xs"
                  />
                  <div
                    v-else
                    class="rounded-md bg-dark border border-white/15 p-4 max-h-60 overflow-y-auto prose prose-sm prose-invert prose-cartel max-w-none"
                    v-html="bioPreviewHtml"
                  />
                </div>

                <div class="flex justify-end gap-3 pt-4 border-t border-white/10">
                  <UiButton variant="outline" @click="editorOpen = false">Batal</UiButton>
                  <UiButton type="submit" :disabled="saving">
                    {{ saving ? 'Menyimpan...' : 'Simpan Anggota' }}
                  </UiButton>
                </div>
              </form>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>

    <!-- Delete Confirmation Dialog -->
    <TransitionRoot appear :show="Boolean(deleteTarget)" as="template">
      <Dialog as="div" class="relative z-50" @close="deleteTarget = null">
        <div class="fixed inset-0 bg-black/80 backdrop-blur-sm" aria-hidden="true" />
        <div class="fixed inset-0 overflow-y-auto p-4">
          <div class="flex min-h-full items-center justify-center">
            <DialogPanel class="w-full max-w-md rounded-lg bg-surface border border-red-500/40 p-6 shadow-2xl">
              <DialogTitle as="h3" class="font-heading text-2xl uppercase text-red-400">
                Konfirmasi Hapus
              </DialogTitle>
              <p class="text-sm text-white/75 mt-2">
                Yakin ingin menghapus anggota <strong>{{ deleteTarget?.ic_name }}</strong> secara permanen?
              </p>
              <div class="flex justify-end gap-3 mt-6">
                <UiButton variant="outline" @click="deleteTarget = null">Batal</UiButton>
                <UiButton variant="destructive" @click="confirmDelete">Hapus</UiButton>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>
  </div>
</template>
