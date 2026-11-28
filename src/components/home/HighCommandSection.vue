<script setup lang="ts">
import { computed, ref } from 'vue';
import { Users } from 'lucide-vue-next';
import { useSiteStore } from '@/stores/siteStore';
import MemberDetailModal from '@/components/members/MemberDetailModal.vue';
import type { Member } from '@/types/content';

const siteStore = useSiteStore();
const command = computed(() => siteStore.content.command);
const members = computed(() => siteStore.highCommand);

const selectedMember = ref<Member | null>(null);
</script>

<template>
  <section id="command" class="py-28 lg:py-36 px-6 lg:px-10">
    <div class="max-w-7xl mx-auto">
      <div class="flex flex-col md:flex-row justify-between md:items-end gap-8 mb-16">
        <div>
          <p class="text-gold text-[10px] tracking-[.35em] uppercase mb-5">
            {{ command.eyebrow }}
          </p>
          <h2 class="font-heading text-6xl sm:text-7xl font-bold uppercase leading-none">
            {{ command.titlePrefix }} <span class="text-gold">{{ command.titleAccent }}</span>
          </h2>
        </div>

        <div class="flex flex-col sm:items-end gap-4">
          <p class="text-white/50 text-sm leading-7 max-w-sm md:text-right">
            {{ command.subtitle }}
          </p>
          <RouterLink
            to="/members"
            class="inline-flex items-center gap-2 border border-gold/60 px-5 py-2.5 text-[10px] tracking-[.2em] uppercase text-gold hover:bg-gold hover:text-dark transition w-fit"
          >
            <Users class="w-3.5 h-3.5" aria-hidden="true" />
            <span>{{ command.viewAllBtnText }}</span>
          </RouterLink>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <article
          v-for="(member, index) in members"
          :key="member.id"
          class="group"
        >
          <button
            type="button"
            class="w-full text-left cursor-pointer focus-visible:outline-gold"
            :aria-label="`Lihat detail ${member.ic_name} (${member.rank})`"
            @click="selectedMember = member"
          >
            <div class="aspect-[3/4] bg-surface relative overflow-hidden border border-white/5 group-hover:border-gold/50 transition">
              <img
                :src="member.avatar_url"
                :alt="`Portrait ${member.ic_name}`"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition duration-700"
              />
              <div class="absolute inset-0 image-overlay" />

              <span class="absolute top-4 left-4 text-[9px] tracking-widest text-gold">
                {{ String(index + 1).padStart(2, '0') }}
              </span>

              <div class="absolute bottom-5 left-4 right-4">
                <p class="text-[8px] sm:text-[9px] tracking-[.2em] text-gold uppercase">
                  {{ member.division }}
                </p>
                <h3 class="font-heading text-2xl sm:text-3xl font-bold uppercase mt-1 text-cream">
                  {{ member.rank }}
                </h3>
                <p class="text-[11px] text-white/60 mt-0.5 truncate">{{ member.ic_name }}</p>
              </div>
            </div>
          </button>

          <p class="text-white/45 text-[10px] sm:text-xs mt-3 leading-5">
            {{ member.ic_name }} — {{ member.rank }}
          </p>
        </article>
      </div>

      <p class="text-[10px] text-white/30 mt-8 tracking-wider">
        {{ command.footnote }}
      </p>
    </div>

    <MemberDetailModal
      :member="selectedMember"
      :open="Boolean(selectedMember)"
      @close="selectedMember = null"
    />
  </section>
</template>
