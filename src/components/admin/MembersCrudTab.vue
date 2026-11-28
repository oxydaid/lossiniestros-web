<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { Dialog, DialogPanel, DialogTitle, TransitionRoot } from '@headlessui/vue';
import { Edit3, Plus, Search, Shield, Trash2, X } from 'lucide-vue-next';
import { api } from '@/services/api';
import { useSiteStore } from '@/stores/siteStore';
import { useToastStore } from '@/stores/toastStore';
import { renderSafeMarkdown } from '@/utils/markdown';
import ImageInput from '@/components/admin/ImageInput.vue';
import type { Member, MemberPayload, MemberStatus } from '@/types/content';

const siteStore = useSiteStore();
const toast = useToastStore();

const members = ref<Member[]>([]);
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
  division: 'Tactical Operations',
  rank: 'Soldado',
  bio: '',
  is_high_command: false,
  display_order: 100,
  status: 'Active',
});

const form = ref<MemberPayload>(emptyForm());

const filteredMembers = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return members.value;
  return members.value.filter((m) =>
    `${m.ic_name} ${m.rank} ${m.division}`.toLowerCase().includes(q)
  );
});

const bioPreviewHtml = computed(() => renderSafeMarkdown(form.value.bio));

async function loadMembers() {
  loading.value = true;
  try {
    const res = await api.getMembers({ limit: 50, page: 1 });
    members.value = res.items;
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Gagal memuat data member.');
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingId.value = null;
  form.value = emptyForm();
  showBioPreview.value = false;
  editorOpen.value = true;
}

function openEdit(member: Member) {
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

onMounted(loadMembers);
</script>

<template>
  <div class="space-y-6">
    <!-- Top Bar -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface border border-white/10 p-4">
      <div class="relative flex-1 max-w-md">
        <Search class="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          v-model="search"
          type="search"
          placeholder="Cari anggota berdasarkan nama IC, jabatan, divisi..."
          class="w-full bg-dark border border-white/15 focus:border-gold pl-10 pr-4 py-2.5 text-xs text-cream"
        />
      </div>

      <button
        type="button"
        class="inline-flex items-center justify-center gap-2 bg-gold hover:bg-cream text-dark px-5 py-2.5 text-xs font-bold uppercase tracking-[.18em] transition cursor-pointer"
        @click="openCreate"
      >
        <Plus class="w-4 h-4" aria-hidden="true" />
        <span>Tambah Anggota</span>
      </button>
    </div>

    <!-- Members Table / List -->
    <div v-if="loading" class="bg-surface border border-white/10 p-10 text-center text-sm text-white/50">
      Memuat daftar anggota...
    </div>

    <div v-else class="bg-surface border border-white/10 overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="border-b border-white/10 text-[10px] tracking-[.2em] uppercase text-gold">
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
                <img :src="m.avatar_url" :alt="m.ic_name" class="w-10 h-12 object-cover bg-dark border border-white/10 shrink-0" />
                <div>
                  <p class="font-semibold text-cream flex items-center gap-1.5">
                    <span>{{ m.ic_name }}</span>
                    <span
                      v-if="m.is_high_command"
                      title="High Command"
                      class="inline-flex items-center gap-1 bg-gold/20 text-gold border border-gold/40 px-1.5 py-0.5 text-[9px] uppercase tracking-wider"
                    >
                      <Shield class="w-2.5 h-2.5" /> HC
                    </span>
                  </p>
                </div>
              </div>
            </td>
            <td class="py-3 px-4 text-white/70 text-xs">{{ m.division }}</td>
            <td class="py-3 px-4 text-gold font-heading text-lg uppercase">{{ m.rank }}</td>
            <td class="py-3 px-4 text-xs">
              <span
                :class="[
                  'px-2 py-0.5 border text-[10px] uppercase tracking-wider',
                  m.status === 'Active'
                    ? 'border-emerald-500/40 text-emerald-300'
                    : m.status === 'Inactive'
                      ? 'border-amber-500/40 text-amber-300'
                      : 'border-white/20 text-white/50',
                ]"
              >
                {{ m.status }}
              </span>
            </td>
            <td class="py-3 px-4 text-xs text-white/50">{{ m.display_order }}</td>
            <td class="py-3 px-4 text-right">
              <div class="inline-flex items-center gap-2">
                <button
                  type="button"
                  class="p-2 border border-white/10 hover:border-gold hover:text-gold text-white/70 transition cursor-pointer"
                  :aria-label="`Edit ${m.ic_name}`"
                  @click="openEdit(m)"
                >
                  <Edit3 class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  class="p-2 border border-white/10 hover:border-red-500 hover:text-red-400 text-white/70 transition cursor-pointer"
                  :aria-label="`Hapus ${m.ic_name}`"
                  @click="deleteTarget = m"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create / Edit Member Modal -->
    <TransitionRoot appear :show="editorOpen" as="template">
      <Dialog as="div" class="relative z-50" @close="editorOpen = false">
        <div class="fixed inset-0 bg-black/80 backdrop-blur-sm" aria-hidden="true" />
        <div class="fixed inset-0 overflow-y-auto p-4 sm:p-6">
          <div class="flex min-h-full items-center justify-center">
            <DialogPanel class="w-full max-w-2xl bg-surface border border-gold/30 p-6 sm:p-8 shadow-2xl">
              <div class="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <DialogTitle as="h3" class="font-heading text-3xl uppercase text-gold">
                  {{ editingId !== null ? 'Edit Anggota' : 'Tambah Anggota Baru' }}
                </DialogTitle>
                <button
                  type="button"
                  class="p-2 text-white/50 hover:text-gold border border-white/10 cursor-pointer"
                  aria-label="Tutup form anggota"
                  @click="editorOpen = false"
                >
                  <X class="w-4 h-4" />
                </button>
              </div>

              <form class="space-y-5" @submit.prevent="handleSaveMember">
                <div class="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Nama IC *</label>
                    <input
                      v-model="form.ic_name"
                      required
                      type="text"
                      placeholder="Contoh: Mateo Mendoza"
                      class="w-full bg-dark border border-white/15 focus:border-gold px-3.5 py-2.5 text-sm text-cream"
                    />
                  </div>

                  <div>
                    <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Jabatan Kartel *</label>
                    <input
                      v-model="form.rank"
                      required
                      type="text"
                      placeholder="Contoh: El Capitán / Sicario"
                      class="w-full bg-dark border border-white/15 focus:border-gold px-3.5 py-2.5 text-sm text-cream"
                    />
                  </div>

                  <div>
                    <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Divisi *</label>
                    <input
                      v-model="form.division"
                      required
                      type="text"
                      placeholder="Contoh: Tactical Operations"
                      class="w-full bg-dark border border-white/15 focus:border-gold px-3.5 py-2.5 text-sm text-cream"
                    />
                  </div>

                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Status</label>
                      <select
                        v-model="form.status"
                        class="w-full bg-dark border border-white/15 focus:border-gold px-3 py-2.5 text-sm text-cream"
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="Retired">Retired</option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-[10px] tracking-[.2em] uppercase text-white/60 mb-1.5">Urutan</label>
                      <input
                        v-model.number="form.display_order"
                        type="number"
                        min="1"
                        class="w-full bg-dark border border-white/15 focus:border-gold px-3 py-2.5 text-sm text-cream"
                      />
                    </div>
                  </div>
                </div>

                <label class="flex items-center gap-2.5 text-xs text-cream cursor-pointer bg-dark/50 border border-white/10 p-3">
                  <input v-model="form.is_high_command" type="checkbox" class="accent-gold" />
                  <span>Tampilkan di bagian <strong>High Command</strong> pada halaman Beranda (4 urutan teratas)</span>
                </label>

                <ImageInput id="member-avatar-input" v-model="form.avatar_url" label="Foto Karakter IC" />

                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <label class="text-[10px] tracking-[.2em] uppercase text-white/60">
                      Keterangan / Biografi IC (Mendukung Markdown)
                    </label>
                    <button
                      type="button"
                      class="text-[10px] uppercase tracking-wider text-gold hover:underline cursor-pointer"
                      @click="showBioPreview = !showBioPreview"
                    >
                      {{ showBioPreview ? 'Mode Edit' : 'Preview Typography' }}
                    </button>
                  </div>

                  <textarea
                    v-if="!showBioPreview"
                    v-model="form.bio"
                    rows="5"
                    placeholder="Tulis biografi IC dengan Markdown (**bold**, *italic*, ### heading, > quote, - list)..."
                    class="w-full bg-dark border border-white/15 focus:border-gold px-3.5 py-2.5 text-sm text-cream font-mono"
                  />
                  <div
                    v-else
                    class="bg-dark border border-white/15 p-4 max-h-60 overflow-y-auto prose prose-sm prose-invert prose-cartel max-w-none"
                    v-html="bioPreviewHtml"
                  />
                </div>

                <div class="flex justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    class="px-5 py-2.5 border border-white/15 text-xs uppercase tracking-wider text-white/70 hover:text-cream cursor-pointer"
                    @click="editorOpen = false"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    :disabled="saving"
                    class="px-6 py-2.5 bg-gold hover:bg-cream text-dark text-xs font-bold uppercase tracking-widest transition disabled:opacity-50 cursor-pointer"
                  >
                    {{ saving ? 'Menyimpan...' : 'Simpan Anggota' }}
                  </button>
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
            <DialogPanel class="w-full max-w-md bg-surface border border-red-500/40 p-6 shadow-2xl">
              <DialogTitle as="h3" class="font-heading text-2xl uppercase text-red-400">
                Konfirmasi Hapus
              </DialogTitle>
              <p class="text-sm text-white/75 mt-2">
                Yakin ingin menghapus anggota <strong>{{ deleteTarget?.ic_name }}</strong> secara permanen?
              </p>
              <div class="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  class="px-4 py-2 border border-white/15 text-xs uppercase tracking-wider text-white/70 cursor-pointer"
                  @click="deleteTarget = null"
                >
                  Batal
                </button>
                <button
                  type="button"
                  class="px-5 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  @click="confirmDelete"
                >
                  Hapus
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>
  </div>
</template>
