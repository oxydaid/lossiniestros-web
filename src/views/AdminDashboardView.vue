<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';
import { ExternalLink, FileEdit, LogOut, Users } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';
import ContentEditorTab from '@/components/admin/ContentEditorTab.vue';
import MembersCrudTab from '@/components/admin/MembersCrudTab.vue';

const router = useRouter();
const auth = useAuthStore();
const toast = useToastStore();

useSeoMeta({
  title: 'Admin Dashboard — Los Siniestros',
  robots: 'noindex, nofollow',
});

const activeTab = ref<'content' | 'members'>('content');

async function handleLogout() {
  await auth.logout();
  toast.show('Anda telah keluar dari Admin Dashboard.', 'info');
  await router.push('/admin/login');
}
</script>

<template>
  <div class="min-h-screen bg-dark text-cream flex flex-col">
    <!-- Admin Top Header -->
    <header class="bg-surface border-b border-white/10 sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-20 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <img
            src="/images/logo-lst.webp"
            alt="Los Siniestros"
            class="h-9 w-auto object-contain hidden sm:block"
          />
          <div>
            <h1 class="font-heading text-xl sm:text-2xl font-bold uppercase tracking-wider">
              ADMIN <span class="text-gold">DASHBOARD</span>
            </h1>
            <p v-if="auth.storageMode" class="text-[10px] text-white/45 tracking-wider uppercase">
              DB: {{ auth.storageMode.database }} · Storage: {{ auth.storageMode.blob }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2.5">
          <RouterLink
            to="/"
            class="inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2 text-[11px] uppercase tracking-wider text-white/75 hover:border-gold hover:text-gold transition"
          >
            <ExternalLink class="w-3.5 h-3.5" aria-hidden="true" />
            <span class="hidden sm:inline">Lihat Web</span>
          </RouterLink>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 border border-red-500/40 px-3.5 py-2 text-[11px] uppercase tracking-wider text-red-300 hover:bg-red-950/60 transition cursor-pointer"
            @click="handleLogout"
          >
            <LogOut class="w-3.5 h-3.5" aria-hidden="true" />
            <span class="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
      <!-- Main Tab Switcher -->
      <div class="flex border-b border-white/10 gap-2">
        <button
          type="button"
          :class="[
            'inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[.18em] border-b-2 transition cursor-pointer',
            activeTab === 'content'
              ? 'border-gold text-gold font-bold'
              : 'border-transparent text-white/55 hover:text-cream',
          ]"
          @click="activeTab = 'content'"
        >
          <FileEdit class="w-4 h-4" aria-hidden="true" />
          <span>Konten &amp; Gambar Utama</span>
        </button>

        <button
          type="button"
          :class="[
            'inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[.18em] border-b-2 transition cursor-pointer',
            activeTab === 'members'
              ? 'border-gold text-gold font-bold'
              : 'border-transparent text-white/55 hover:text-cream',
          ]"
          @click="activeTab = 'members'"
        >
          <Users class="w-4 h-4" aria-hidden="true" />
          <span>Manajemen Anggota (CRUD)</span>
        </button>
      </div>

      <ContentEditorTab v-show="activeTab === 'content'" />
      <MembersCrudTab v-show="activeTab === 'members'" />
    </main>
  </div>
</template>
