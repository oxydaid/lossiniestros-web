<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';
import { Dialog, DialogPanel, TransitionChild, TransitionRoot } from '@headlessui/vue';
import { ExternalLink, FileEdit, Globe, Layers, LogOut, Menu, Users, X } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useSiteStore } from '@/stores/siteStore';
import { useToastStore } from '@/stores/toastStore';
import ContentEditorTab from '@/components/admin/ContentEditorTab.vue';
import MembersCrudTab from '@/components/admin/MembersCrudTab.vue';
import DivisionsRanksCrudTab from '@/components/admin/DivisionsRanksCrudTab.vue';
import SeoSettingsTab from '@/components/admin/SeoSettingsTab.vue';
import UiButton from '@/components/ui/UiButton.vue';

const router = useRouter();
const auth = useAuthStore();
const siteStore = useSiteStore();
const toast = useToastStore();

useSeoMeta({
  title: 'Admin Dashboard — Los Siniestros',
  robots: 'noindex, nofollow',
});

type AdminTab = 'content' | 'members' | 'org' | 'seo';

const activeTab = ref<AdminTab>('content');
const sidebarOpen = ref(false);
const membersTabRef = ref<InstanceType<typeof MembersCrudTab> | null>(null);

const navItems = [
  { id: 'content', label: 'Konten & Gambar', icon: FileEdit },
  { id: 'members', label: 'Manajemen Anggota', icon: Users },
  { id: 'org', label: 'Divisi & Jabatan', icon: Layers },
  { id: 'seo', label: 'SEO & Open Graph', icon: Globe },
] as const;

function selectTab(tab: AdminTab) {
  activeTab.value = tab;
  sidebarOpen.value = false;
}

async function handleLogout() {
  sidebarOpen.value = false;
  await auth.logout();
  toast.show('Anda telah keluar dari Admin Dashboard.', 'info');
  await router.push('/admin/login');
}

onMounted(() => {
  siteStore.fetchHomeData(true);
});
</script>

<template>
  <div class="min-h-screen bg-dark text-cream flex flex-col md:flex-row">
    <!-- Desktop Persistent Left Sidebar -->
    <aside class="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-surface border-r border-white/10 z-30">
      <div class="h-18 px-5 border-b border-white/10 flex items-center gap-3">
        <img src="/images/logo-lst.webp" alt="Los Siniestros" class="h-8 w-auto object-contain" />
        <div class="min-w-0">
          <p class="font-heading text-lg font-bold uppercase tracking-wider leading-tight">
            ADMIN <span class="text-gold">PANEL</span>
          </p>
          <p v-if="auth.storageMode" class="text-[9px] text-white/45 tracking-wider uppercase truncate">
            {{ auth.storageMode.database }} · {{ auth.storageMode.blob }}
          </p>
        </div>
      </div>

      <nav aria-label="Admin Navigation" class="flex-1 p-3 space-y-1">
        <button
          v-for="item in navItems"
          :key="item.id"
          type="button"
          :class="[
            'w-full flex items-center gap-3 rounded-md px-3.5 py-2.5 text-xs font-medium tracking-wider uppercase transition cursor-pointer',
            activeTab === item.id
              ? 'bg-gold text-dark font-bold'
              : 'text-white/65 hover:bg-white/5 hover:text-cream',
          ]"
          @click="selectTab(item.id)"
        >
          <component :is="item.icon" class="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{{ item.label }}</span>
        </button>
      </nav>

      <div class="p-3 border-t border-white/10 space-y-2">
        <RouterLink
          to="/"
          class="w-full inline-flex items-center justify-center gap-2 rounded-md border border-white/15 px-3 py-2 text-[11px] uppercase tracking-wider text-white/75 hover:border-gold hover:text-gold transition"
        >
          <ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Lihat Web</span>
        </RouterLink>

        <UiButton variant="outline" size="sm" class="w-full border-red-500/40 text-red-300 hover:bg-red-950/50 hover:text-red-200" @click="handleLogout">
          <LogOut class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Logout</span>
        </UiButton>
      </div>
    </aside>

    <!-- Mobile Top Header -->
    <header class="md:hidden bg-surface border-b border-white/10 sticky top-0 z-30">
      <div class="px-4 h-16 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5">
          <UiButton
            variant="outline"
            size="icon"
            aria-label="Buka menu sidebar admin"
            @click="sidebarOpen = true"
          >
            <Menu class="w-4 h-4" />
          </UiButton>
          <div>
            <h1 class="font-heading text-xl font-bold uppercase tracking-wider leading-tight">
              ADMIN <span class="text-gold">DASHBOARD</span>
            </h1>
            <p class="text-[10px] text-white/45 uppercase tracking-wider">
              {{ navItems.find((i) => i.id === activeTab)?.label }}
            </p>
          </div>
        </div>

        <RouterLink
          to="/"
          class="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-wider text-white/75 hover:border-gold hover:text-gold"
        >
          <ExternalLink class="w-3 h-3" aria-hidden="true" />
          <span>Web</span>
        </RouterLink>
      </div>
    </header>

    <!-- Mobile Sidebar Drawer -->
    <TransitionRoot appear :show="sidebarOpen" as="template">
      <Dialog as="div" class="relative z-50 md:hidden" @close="sidebarOpen = false">
        <TransitionChild
          as="template"
          enter="duration-200 ease-out"
          enter-from="opacity-0"
          enter-to="opacity-100"
          leave="duration-150 ease-in"
          leave-from="opacity-100"
          leave-to="opacity-0"
        >
          <div class="fixed inset-0 bg-black/80 backdrop-blur-sm" aria-hidden="true" />
        </TransitionChild>

        <div class="fixed inset-0 flex">
          <TransitionChild
            as="template"
            enter="duration-200 ease-out"
            enter-from="-translate-x-full"
            enter-to="translate-x-0"
            leave="duration-150 ease-in"
            leave-from="translate-x-0"
            leave-to="-translate-x-full"
          >
            <DialogPanel class="relative flex w-72 max-w-[82vw] flex-col bg-surface border-r border-gold/25 shadow-2xl">
              <div class="h-16 px-4 border-b border-white/10 flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                  <img src="/images/logo-lst.webp" alt="Los Siniestros" class="h-8 w-auto object-contain" />
                  <span class="font-heading text-lg font-bold uppercase text-gold">Admin</span>
                </div>
                <UiButton variant="ghost" size="icon" aria-label="Tutup sidebar" @click="sidebarOpen = false">
                  <X class="w-4 h-4" />
                </UiButton>
              </div>

              <nav aria-label="Mobile Admin Navigation" class="flex-1 p-3 space-y-1.5">
                <button
                  v-for="item in navItems"
                  :key="item.id"
                  type="button"
                  :class="[
                    'w-full flex items-center gap-3 rounded-md px-3.5 py-3 text-xs font-medium tracking-wider uppercase transition cursor-pointer',
                    activeTab === item.id
                      ? 'bg-gold text-dark font-bold'
                      : 'text-white/75 hover:bg-white/5 hover:text-cream',
                  ]"
                  @click="selectTab(item.id)"
                >
                  <component :is="item.icon" class="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{{ item.label }}</span>
                </button>
              </nav>

              <div class="p-4 border-t border-white/10 space-y-2.5">
                <p v-if="auth.storageMode" class="text-[10px] text-white/40 uppercase tracking-wider">
                  DB: {{ auth.storageMode.database }} · Storage: {{ auth.storageMode.blob }}
                </p>
                <UiButton
                  variant="outline"
                  class="w-full border-red-500/40 text-red-300 hover:bg-red-950/50"
                  @click="handleLogout"
                >
                  <LogOut class="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Logout</span>
                </UiButton>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </TransitionRoot>

    <!-- Main Content Area -->
    <main class="flex-1 md:pl-64 min-w-0">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div class="hidden md:flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h1 class="font-heading text-3xl font-bold uppercase tracking-wide">
              {{ navItems.find((i) => i.id === activeTab)?.label }}
            </h1>
            <p class="text-xs text-white/45 mt-0.5">
              Perubahan tersimpan langsung ke database dan tampil secara dinamis di website.
            </p>
          </div>
        </div>

        <ContentEditorTab v-show="activeTab === 'content'" />
        <MembersCrudTab v-show="activeTab === 'members'" ref="membersTabRef" />
        <DivisionsRanksCrudTab
          v-show="activeTab === 'org'"
          @updated="membersTabRef?.reload()"
        />
        <SeoSettingsTab v-show="activeTab === 'seo'" />
      </div>
    </main>
  </div>
</template>
