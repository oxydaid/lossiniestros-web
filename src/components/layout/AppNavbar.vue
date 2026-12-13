<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  Dialog,
  DialogPanel,
  Menu as DropdownMenu,
  MenuButton,
  MenuItem,
  MenuItems,
  TransitionChild,
  TransitionRoot,
} from '@headlessui/vue';
import { BookImage, BookOpen, ChevronDown, Compass, Home, Images, Layers, MapPin, Menu, ScrollText, Shield, Users, X } from 'lucide-vue-next';
import { useSiteStore } from '@/stores/siteStore';

const route = useRoute();
const siteStore = useSiteStore();
const mobileOpen = ref(false);
const isScrolled = ref(false);

const brand = computed(() => siteStore.content.brand);
const isHome = computed(() => route.path === '/');

// Grouped so new pages do not widen the desktop bar.
const navGroups = [
  {
    label: 'Profil',
    links: [
      { to: '/#identity', label: 'Identity' },
      { to: '/#story', label: 'Our Story' },
      { to: '/#command', label: 'High Command' },
      { to: '/#territory', label: 'Territory' },
    ],
  },
  {
    label: 'Organisasi',
    links: [
      { to: '/structure', label: 'Divisi & Jabatan' },
      { to: '/members', label: 'Members' },
      { to: '/rules', label: 'Rules & Protocol' },
    ],
  },
  {
    label: 'Media',
    links: [
      { to: '/gallery', label: 'Galeri' },
      { to: '/ssrp', label: 'SSRP Stories' },
    ],
  },
];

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
      class="max-w-7xl mx-auto px-6 lg:px-10 h-16 sm:h-18 flex items-center justify-between gap-4"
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
      <div class="hidden md:flex items-center gap-7 text-[11px] tracking-[.18em] uppercase text-white/65">
        <DropdownMenu v-for="group in navGroups" :key="group.label" as="div" class="relative">
          <MenuButton
            :class="[
              'flex items-center gap-1.5 py-2 uppercase tracking-[.18em] hover:text-gold transition cursor-pointer',
              group.links.some((l) => route.path === l.to || route.path.startsWith(`${l.to}/`)) ? 'text-gold font-semibold' : '',
            ]"
          >
            {{ group.label }}
            <ChevronDown class="w-3 h-3" aria-hidden="true" />
          </MenuButton>
          <MenuItems
            class="absolute left-1/2 -translate-x-1/2 mt-2 min-w-48 bg-surface border border-gold/25 py-1.5 shadow-2xl focus:outline-none"
          >
            <MenuItem v-for="link in group.links" :key="link.to" v-slot="{ active }">
              <RouterLink
                :to="link.to"
                :class="[
                  'block px-4 py-2.5 whitespace-nowrap transition',
                  active ? 'bg-gold/15 text-gold' : 'text-white/75',
                ]"
              >
                {{ link.label }}
              </RouterLink>
            </MenuItem>
          </MenuItems>
        </DropdownMenu>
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
          aria-controls="mobile-nav-sidebar"
          aria-label="Toggle navigation sidebar"
          @click="mobileOpen = true"
        >
          <Menu class="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </nav>

    <!-- Mobile Sidebar Drawer -->
    <TransitionRoot appear :show="mobileOpen" as="template">
      <Dialog as="div" class="relative z-50 md:hidden" @close="mobileOpen = false">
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

        <div class="fixed inset-0 flex justify-end">
          <TransitionChild
            as="template"
            enter="duration-200 ease-out"
            enter-from="translate-x-full"
            enter-to="translate-x-0"
            leave="duration-150 ease-in"
            leave-from="translate-x-0"
            leave-to="translate-x-full"
          >
            <DialogPanel
              id="mobile-nav-sidebar"
              class="relative flex w-72 max-w-[82vw] flex-col bg-surface border-l border-gold/25 shadow-2xl"
            >
              <div class="h-16 px-5 border-b border-white/10 flex items-center justify-between">
                <img
                  v-if="brand.logoUrl"
                  :src="brand.logoUrl"
                  :alt="brand.name"
                  width="933"
                  height="500"
                  class="h-8 w-auto object-contain"
                />
                <span v-else class="font-heading text-xl font-bold text-gold">{{ brand.shortName }}</span>

                <button
                  type="button"
                  class="p-2 text-white/60 hover:text-gold border border-white/10 cursor-pointer"
                  aria-label="Tutup menu navigasi"
                  @click="mobileOpen = false"
                >
                  <X class="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile Navigation" class="flex-1 overflow-y-auto p-4 space-y-1.5 text-xs tracking-[.18em] uppercase text-white/80">
                <RouterLink
                  to="/"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-white/5 hover:text-gold transition"
                >
                  <Home class="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>Beranda</span>
                </RouterLink>
                <RouterLink
                  to="/#identity"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-white/5 hover:text-gold transition"
                >
                  <Compass class="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>Identity</span>
                </RouterLink>
                <RouterLink
                  to="/#story"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-white/5 hover:text-gold transition"
                >
                  <BookOpen class="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>Our Story</span>
                </RouterLink>
                <RouterLink
                  to="/#command"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-white/5 hover:text-gold transition"
                >
                  <Shield class="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>High Command</span>
                </RouterLink>
                <RouterLink
                  to="/#territory"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-white/5 hover:text-gold transition"
                >
                  <MapPin class="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>Territory</span>
                </RouterLink>
                <RouterLink
                  to="/structure"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-white/5 hover:text-gold transition"
                  active-class="bg-gold/15 text-gold font-semibold"
                >
                  <Layers class="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>Divisi &amp; Jabatan</span>
                </RouterLink>
                <RouterLink
                  to="/members"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-white/5 hover:text-gold transition"
                  active-class="bg-gold/15 text-gold font-semibold"
                >
                  <Users class="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>All Members</span>
                </RouterLink>
                <RouterLink
                  to="/rules"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-white/5 hover:text-gold transition"
                  active-class="bg-gold/15 text-gold font-semibold"
                >
                  <ScrollText class="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>Rules &amp; Protocol</span>
                </RouterLink>
                <RouterLink
                  to="/gallery"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-white/5 hover:text-gold transition"
                  active-class="bg-gold/15 text-gold font-semibold"
                >
                  <Images class="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>Galeri</span>
                </RouterLink>
                <RouterLink
                  to="/ssrp"
                  class="flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-white/5 hover:text-gold transition"
                  active-class="bg-gold/15 text-gold font-semibold"
                >
                  <BookImage class="w-4 h-4 text-gold" aria-hidden="true" />
                  <span>SSRP Stories</span>
                </RouterLink>
              </nav>

              <div class="p-4 border-t border-white/10">
                <button
                  type="button"
                  class="w-full bg-gold text-dark px-5 py-3.5 text-[11px] font-bold tracking-[.2em] uppercase hover:bg-cream transition cursor-pointer"
                  @click="handleJoinClick"
                >
                  {{ brand.navJoinText }} ↗
                </button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </TransitionRoot>
  </header>
</template>
