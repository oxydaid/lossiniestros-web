<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppNavbar from '@/components/layout/AppNavbar.vue';
import AppFooter from '@/components/layout/AppFooter.vue';
import JoinModal from '@/components/common/JoinModal.vue';
import ToastContainer from '@/components/common/ToastContainer.vue';
import { useSiteStore } from '@/stores/siteStore';
import { applyThemePalette } from '@/utils/theme';

const route = useRoute();
const siteStore = useSiteStore();

const isAdminRoute = computed(() => {
  if (route.path.startsWith('/admin')) return true;
  // Prevent flash of public navbar/footer before async initial route resolution finishes
  if (route.matched.length === 0 && typeof window !== 'undefined') {
    return window.location.pathname.startsWith('/admin');
  }
  return false;
});

// Until content arrives, keep the colours the server injected into the page.
watch(
  () => siteStore.loaded && siteStore.content.theme,
  (theme) => theme && applyThemePalette(theme),
  { deep: true, immediate: true }
);

onMounted(() => {
  siteStore.fetchHomeData();
});
</script>

<template>
  <div class="min-h-screen flex flex-col bg-dark text-cream">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-gold focus:text-dark focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:tracking-widest"
    >
      Skip to main content
    </a>

    <AppNavbar v-if="!isAdminRoute" />

    <div id="main-content" class="flex-1 flex flex-col">
      <RouterView />
    </div>

    <AppFooter v-if="!isAdminRoute" />
    <JoinModal />
    <ToastContainer />
  </div>
</template>
