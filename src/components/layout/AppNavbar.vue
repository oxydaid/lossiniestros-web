<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Menu, X } from 'lucide-vue-next';
import { useSiteStore } from '@/stores/siteStore';

const route = useRoute();
const siteStore = useSiteStore();
const mobileOpen = ref(false);
const isScrolled = ref(false);

const brand = computed(() => siteStore.content.brand);
const isHome = computed(() => route.path === '/');

function handleScroll() {
  isScrolled.value = window.scrollY > 24;
}

onMounted(() => {
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll);
});

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false;
  }
);

function handleJoinClick() {
  mobileOpen.value = false;
  siteStore.openJoinModal();
}
</script>

<template>
  <header
    :class="[
      'z-40 inset-x-0 transition-all duration-300',
      isHome
        ? [
            'absolute md:fixed top-0',
            isScrolled
              ? 'md:bg-dark/90 md:backdrop-blur-md md:border-b md:border-white/10 md:shadow-lg'
              : 'bg-transparent border-b border-transparent',
          ]
        : 'sticky top-0 bg-dark/95 backdrop-blur-md border-b border-white/5',
    ]"
  >
    <nav
      aria-label="Primary Navigation"
      class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4"
    >
      <RouterLink
        to="/"
        class="flex items-center gap-2.5 shrink-0 focus-visible:outline-gold"
        :aria-label="`${brand.name} Home`"
      >
        <img
          v-if="brand.logoUrl"
          :src="brand.logoUrl"
          :alt="brand.name"
          width="933"
          height="500"
          class="h-8 sm:h-10 w-auto object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]"
        />
        <template v-else>
          <div class="w-9 h-9 border border-gold/50 flex items-center justify-center shrink-0">
            <span class="font-heading text-xl font-bold text-gold">{{ brand.shortName }}</span>
          </div>

          <div>
            <span class="block font-heading text-lg font-bold tracking-[.15em] text-cream leading-tight">
              {{ brand.name }}
            </span>
            <span class="block text-[8px] tracking-[.35em] text-gold uppercase">
              {{ brand.tagline }}
            </span>
          </div>
        </template>
      </RouterLink>

      <!-- Desktop Navigation -->
      <div class="hidden md:flex items-center gap-5 lg:gap-7 text-[10px] lg:text-[11px] tracking-[.18em] uppercase text-white/65">
        <RouterLink to="/#identity" class="hover:text-gold transition whitespace-nowrap">Identity</RouterLink>
        <RouterLink to="/#story" class="hover:text-gold transition whitespace-nowrap">Our Story</RouterLink>
        <RouterLink to="/#command" class="hover:text-gold transition whitespace-nowrap">High Command</RouterLink>
        <RouterLink to="/#territory" class="hover:text-gold transition whitespace-nowrap">Territory</RouterLink>
        <RouterLink
          to="/members"
          class="hover:text-gold transition whitespace-nowrap"
          active-class="text-gold font-semibold"
        >
          Members
        </RouterLink>
      </div>

      <div class="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          class="hidden sm:inline-flex border border-gold/60 px-4 py-2 text-[10px] tracking-[.18em] uppercase text-gold hover:bg-gold hover:text-dark transition cursor-pointer whitespace-nowrap"
          @click="handleJoinClick"
        >
          {{ brand.navJoinText }} ↗
        </button>

        <button
          type="button"
          class="md:hidden p-2 border border-white/15 text-cream hover:border-gold hover:text-gold transition cursor-pointer"
          :aria-expanded="mobileOpen"
          aria-controls="mobile-nav-drawer"
          aria-label="Toggle navigation menu"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" class="w-4 h-4" aria-hidden="true" />
          <Menu v-else class="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </nav>

    <!-- Mobile Navigation Drawer -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="mobileOpen"
        id="mobile-nav-drawer"
        class="md:hidden bg-surface/95 backdrop-blur-md border-y border-gold/20 px-6 py-6"
      >
        <div class="flex flex-col gap-4 text-xs tracking-[.2em] uppercase text-white/80">
          <RouterLink to="/#identity" class="py-1.5 hover:text-gold transition">Identity</RouterLink>
          <RouterLink to="/#story" class="py-1.5 hover:text-gold transition">Our Story</RouterLink>
          <RouterLink to="/#command" class="py-1.5 hover:text-gold transition">High Command</RouterLink>
          <RouterLink to="/#territory" class="py-1.5 hover:text-gold transition">Territory</RouterLink>
          <RouterLink
            to="/members"
            class="py-1.5 hover:text-gold transition"
            active-class="text-gold font-semibold"
          >
            All Members
          </RouterLink>
          <button
            type="button"
            class="mt-2 w-full bg-gold text-dark px-5 py-3.5 text-[11px] font-bold tracking-[.2em] uppercase hover:bg-cream transition cursor-pointer"
            @click="handleJoinClick"
          >
            {{ brand.navJoinText }} ↗
          </button>
        </div>
      </div>
    </Transition>
  </header>
</template>
