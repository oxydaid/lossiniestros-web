<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useToastStore } from '@/stores/toastStore';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const toast = useToastStore();

useSeoMeta({
  title: 'Admin Login — Los Siniestros',
  robots: 'noindex, nofollow',
});

const password = ref('');
const loading = ref(false);
const errorMessage = ref('');

async function handleSubmit() {
  if (!password.value) {
    errorMessage.value = 'Password wajib diisi.';
    return;
  }

  loading.value = true;
  errorMessage.value = '';
  try {
    await auth.login(password.value);
    toast.success('Berhasil masuk ke Admin Dashboard.');
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/admin';
    await router.push(redirect);
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'Login gagal.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <main class="min-h-screen flex items-center justify-center px-6 py-16 bg-dark">
    <div class="w-full max-w-md bg-surface border border-gold/25 p-8 shadow-2xl">
      <div class="flex items-center justify-between mb-8">
        <RouterLink
          to="/"
          class="inline-flex items-center gap-2 text-[11px] uppercase tracking-[.2em] text-white/50 hover:text-gold transition"
        >
          <ArrowLeft class="w-3.5 h-3.5" aria-hidden="true" />
          <span>Beranda</span>
        </RouterLink>

        <img
          src="/images/logo-lst.webp"
          alt="Los Siniestros"
          class="h-10 w-auto object-contain"
        />
      </div>

      <p class="text-gold text-[10px] tracking-[.35em] uppercase flex items-center gap-2">
        <ShieldCheck class="w-3.5 h-3.5" aria-hidden="true" />
        Restricted Access
      </p>
      <h1 class="font-heading text-4xl font-bold uppercase tracking-wide mt-2">
        ADMIN <span class="text-gold">LOGIN.</span>
      </h1>
      <p class="text-xs text-white/50 mt-2 leading-relaxed">
        Masuk untuk mengelola konten beranda, tombol CTA, gambar, dan data anggota kartel.
      </p>

      <form class="mt-7 space-y-5" @submit.prevent="handleSubmit">
        <div>
          <label for="admin-password" class="block text-[10px] tracking-[.25em] uppercase text-white/60 mb-2">
            Admin Password
          </label>
          <div class="relative">
            <Lock
              class="w-4 h-4 text-white/35 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="admin-password"
              v-model="password"
              type="password"
              autocomplete="current-password"
              required
              placeholder="Masukkan password admin..."
              class="w-full bg-dark border border-white/15 focus:border-gold pl-10 pr-4 py-3 text-sm text-cream placeholder:text-white/30"
            />
          </div>
        </div>

        <p v-if="errorMessage" role="alert" class="text-xs text-red-400 bg-red-950/50 border border-red-500/40 px-3.5 py-2.5">
          {{ errorMessage }}
        </p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-gold hover:bg-cream text-dark py-3.5 text-xs font-bold uppercase tracking-[.2em] transition disabled:opacity-50 cursor-pointer"
        >
          {{ loading ? 'Memverifikasi...' : 'Masuk Dashboard' }}
        </button>
      </form>
    </div>
  </main>
</template>
