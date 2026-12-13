<script setup lang="ts">
import { computed } from 'vue';
import { useSiteStore } from '@/stores/siteStore';

const siteStore = useSiteStore();
const brand = computed(() => siteStore.content.brand);
const footer = computed(() => siteStore.content.footer);
</script>

<template>
  <footer class="py-10 px-6 lg:px-10 border-t border-white/5 bg-dark">
    <div class="max-w-7xl mx-auto">
      <div class="flex flex-col sm:flex-row justify-between items-center gap-7">
        <RouterLink to="/" class="flex items-center gap-3" :aria-label="`${brand.name} Home`">
          <img
            v-if="brand.logoUrl"
            :src="brand.logoUrl"
            :alt="brand.name"
            width="933"
            height="500"
            loading="lazy"
            decoding="async"
            class="h-10 w-auto object-contain"
          />
          <template v-else>
            <div class="w-10 h-10 border border-gold/40 flex items-center justify-center">
              <span class="font-heading text-xl font-bold text-gold">{{ brand.shortName }}</span>
            </div>

            <div>
              <p class="font-heading text-lg font-bold tracking-widest">{{ brand.name }}</p>
              <p class="text-[8px] text-gold tracking-[.3em] uppercase">{{ brand.tagline }}</p>
            </div>
          </template>
        </RouterLink>

        <div class="text-center sm:text-right">
          <p class="text-[10px] text-white/45 tracking-[.2em] uppercase">
            {{ footer.copyright }}
          </p>
          <p class="text-[9px] text-white/30 tracking-widest uppercase mt-2">
            {{ footer.subtext }}
          </p>
        </div>
      </div>

      <div class="border-t border-white/5 mt-9 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
        <p class="text-[9px] text-white/30 tracking-widest uppercase">
          {{ footer.motto }}
        </p>

        <div class="flex flex-wrap justify-center sm:justify-end items-center gap-x-6 gap-y-2">
          <RouterLink
            to="/structure"
            class="text-[9px] text-white/40 hover:text-gold tracking-widest uppercase transition"
          >
            Divisions &amp; Ranks
          </RouterLink>
          <RouterLink
            to="/members"
            class="text-[9px] text-white/40 hover:text-gold tracking-widest uppercase transition"
          >
            Members Roster
          </RouterLink>
          <RouterLink
            to="/rules"
            class="text-[9px] text-white/40 hover:text-gold tracking-widest uppercase transition"
          >
            Rules
          </RouterLink>
          <RouterLink
            to="/gallery"
            class="text-[9px] text-white/40 hover:text-gold tracking-widest uppercase transition"
          >
            Gallery
          </RouterLink>
          <RouterLink
            to="/ssrp"
            class="text-[9px] text-white/40 hover:text-gold tracking-widest uppercase transition"
          >
            SSRP
          </RouterLink>
          <RouterLink
            to="/admin"
            class="text-[9px] text-white/25 hover:text-gold tracking-widest uppercase transition"
          >
            Admin
          </RouterLink>
          <a
            :href="footer.discordUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[9px] text-gold/70 hover:text-gold tracking-widest uppercase transition"
          >
            {{ footer.discordLabel }}
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>
