<script setup lang="ts">
import { computed } from 'vue';
import { useSiteStore } from '@/stores/siteStore';

const siteStore = useSiteStore();
const story = computed(() => siteStore.content.story);
</script>

<template>
  <section id="story" class="py-24 bg-surface border-y border-white/5">
    <div class="max-w-7xl mx-auto px-6 lg:px-10">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
        <div>
          <p class="text-gold text-[10px] tracking-[.35em] uppercase mb-5">
            {{ story.eyebrow }}
          </p>
          <h2 class="font-heading text-6xl sm:text-7xl font-bold uppercase leading-none">
            {{ story.titlePrefix }} <span class="text-gold">{{ story.titleAccent }}</span>
          </h2>
        </div>

        <p class="text-white/50 text-sm leading-7 max-w-sm">
          {{ story.subtitle }}
        </p>
      </div>

      <!-- CHAPTER 01 -->
      <div class="grid md:grid-cols-2 gap-8 lg:gap-16 items-center mb-20">
        <div class="min-h-[300px] sm:min-h-[400px] relative overflow-hidden bg-dark">
          <img
            :src="story.chapter1.imageUrl"
            :alt="`${story.chapter1.titleTop} ${story.chapter1.titleAccent}`"
            loading="lazy"
            decoding="async"
            class="absolute inset-0 w-full h-full object-cover"
          />
          <div
            class="absolute inset-0"
            style="background: linear-gradient(0deg, rgba(23, 22, 20, 0.72), transparent 75%);"
          />

          <div class="absolute bottom-7 left-7 z-10">
            <span class="font-heading text-7xl font-bold text-white/25">{{ story.chapter1.number }}</span>
            <p class="text-xs tracking-[.25em] uppercase text-gold">{{ story.chapter1.badge }}</p>
          </div>
        </div>

        <div>
          <p class="text-gold text-[10px] tracking-[.3em] uppercase mb-5">
            {{ story.chapter1.eyebrow }}
          </p>
          <h3 class="font-heading text-4xl sm:text-5xl font-bold uppercase leading-none mb-7">
            {{ story.chapter1.titleTop }}<br />
            <span class="text-gold">{{ story.chapter1.titleAccent }}</span>
          </h3>

          <p
            v-for="(p, idx) in story.chapter1.paragraphs"
            :key="idx"
            :class="['text-sm leading-8', idx === 0 ? 'text-white/65' : 'text-white/50 mt-5']"
          >
            {{ p }}
          </p>
        </div>
      </div>

      <!-- CHAPTER 02 -->
      <div class="grid md:grid-cols-2 gap-8 lg:gap-16 items-center mb-20">
        <div class="min-h-[300px] sm:min-h-[400px] relative overflow-hidden md:order-2 bg-dark">
          <img
            :src="story.chapter2.imageUrl"
            :alt="`${story.chapter2.titleTop} ${story.chapter2.titleAccent}`"
            loading="lazy"
            decoding="async"
            class="absolute inset-0 w-full h-full object-cover"
          />
          <div
            class="absolute inset-0"
            style="background: linear-gradient(0deg, rgba(23, 22, 20, 0.78), rgba(23, 22, 20, 0.08));"
          />

          <div class="absolute bottom-7 left-7 z-10">
            <span class="font-heading text-7xl font-bold text-white/25">{{ story.chapter2.number }}</span>
            <p class="text-xs tracking-[.25em] uppercase text-gold">{{ story.chapter2.badge }}</p>
          </div>
        </div>

        <div class="md:order-1">
          <p class="text-gold text-[10px] tracking-[.3em] uppercase mb-5">
            {{ story.chapter2.eyebrow }}
          </p>
          <h3 class="font-heading text-4xl sm:text-5xl font-bold uppercase leading-none mb-7">
            {{ story.chapter2.titleTop }}<br />
            <span class="text-gold">{{ story.chapter2.titleAccent }}</span>
          </h3>

          <p
            v-for="(p, idx) in story.chapter2.paragraphs"
            :key="idx"
            :class="['text-sm leading-8', idx === 0 ? 'text-white/65' : 'text-white/50 mt-5']"
          >
            {{ p }}
          </p>
        </div>
      </div>

      <!-- CHAPTER 03 -->
      <div class="border-t border-white/10 pt-16">
        <div class="grid md:grid-cols-2 gap-10 lg:gap-20">
          <div>
            <p class="text-gold text-[10px] tracking-[.3em] uppercase mb-5">
              {{ story.chapter3.eyebrow }}
            </p>
            <h3 class="font-heading text-4xl sm:text-5xl font-bold uppercase leading-none">
              {{ story.chapter3.titleTop }}<br />
              <span class="text-gold">{{ story.chapter3.titleAccent }}</span>
            </h3>
          </div>

          <div>
            <p
              v-for="(p, idx) in story.chapter3.paragraphs"
              :key="idx"
              :class="['text-sm leading-8', idx === 0 ? 'text-white/65' : 'text-white/50 mt-5']"
            >
              {{ p }}
            </p>

            <blockquote class="border-l-2 border-gold pl-6 mt-8">
              <p class="font-heading text-2xl sm:text-3xl uppercase italic text-cream">
                {{ story.chapter3.quote }}
              </p>
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
