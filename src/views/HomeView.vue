<script setup lang="ts">
import { computed } from 'vue';
import { useHead, useSeoMeta } from '@unhead/vue';
import HeroSection from '@/components/home/HeroSection.vue';
import IdentitySection from '@/components/home/IdentitySection.vue';
import StorySection from '@/components/home/StorySection.vue';
import HighCommandSection from '@/components/home/HighCommandSection.vue';
import TerritorySection from '@/components/home/TerritorySection.vue';
import RecruitmentSection from '@/components/home/RecruitmentSection.vue';
import { useSiteStore } from '@/stores/siteStore';

const siteStore = useSiteStore();
const c = computed(() => siteStore.content);

useSeoMeta({
  title: () => `${c.value.brand.name} — ${c.value.brand.shortName} | Vice Side`,
  description: () => c.value.hero.subtitle,
  ogTitle: () => `${c.value.brand.name} — ${c.value.brand.tagline}`,
  ogDescription: () => c.value.hero.subtitle,
  ogImage: () => c.value.hero.bgImageUrl,
  ogType: 'website',
  twitterCard: 'summary_large_image',
});

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: () =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: c.value.brand.name,
          alternateName: c.value.brand.shortName,
          description: c.value.hero.subtitle,
          sameAs: [c.value.joinModal.discordUrl],
        }),
    },
  ],
});
</script>

<template>
  <main>
    <HeroSection />
    <IdentitySection />
    <StorySection />
    <HighCommandSection />
    <TerritorySection />
    <RecruitmentSection />
  </main>
</template>
