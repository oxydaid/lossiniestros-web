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
const seo = computed(() => siteStore.content.seo);

function resolveAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = (
    seo.value.canonicalBaseUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://lossiniestros.vercel.app')
  ).replace(/\/+$/, '');
  const rel = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${rel}`;
}

const canonicalUrl = computed(() =>
  (seo.value.canonicalBaseUrl || 'https://lossiniestros.vercel.app').replace(/\/+$/, '') + '/'
);
const ogImageAbsolute = computed(() =>
  resolveAbsoluteUrl(seo.value.ogImageUrl || c.value.hero.bgImageUrl)
);

useSeoMeta({
  title: () => seo.value.siteTitle || `${c.value.brand.name} — ${c.value.brand.shortName} | Vice Side`,
  description: () => seo.value.metaDescription || c.value.hero.subtitle,
  keywords: () => seo.value.keywords,
  robots: () => (seo.value.robotsIndex ? 'index, follow' : 'noindex, nofollow'),
  ogTitle: () => seo.value.ogTitle || `${c.value.brand.name} — ${c.value.brand.tagline}`,
  ogDescription: () => seo.value.ogDescription || seo.value.metaDescription || c.value.hero.subtitle,
  ogSiteName: () => seo.value.ogSiteName || c.value.brand.name,
  ogUrl: () => canonicalUrl.value,
  ogImage: () => ogImageAbsolute.value,
  ogType: 'website',
  twitterCard: () => seo.value.twitterCard || 'summary_large_image',
  twitterTitle: () => seo.value.ogTitle || seo.value.siteTitle,
  twitterDescription: () => seo.value.ogDescription || seo.value.metaDescription,
  twitterImage: () => ogImageAbsolute.value,
});

useHead({
  link: [{ rel: 'canonical', href: () => canonicalUrl.value }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: () =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: c.value.brand.name,
          alternateName: c.value.brand.shortName,
          url: canonicalUrl.value,
          description: seo.value.metaDescription || c.value.hero.subtitle,
          sameAs: [c.value.joinModal.discordUrl].filter(Boolean),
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
