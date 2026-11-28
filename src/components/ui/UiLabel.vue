<script setup lang="ts">
import { cn } from '@/lib/utils';

const props = withDefaults(
  defineProps<{
    for?: string;
    class?: string;
  }>(),
  {
    for: undefined,
    class: '',
  }
);
</script>

<template>
  <label
    :for="props.for"
    :class="cn('block text-[11px] font-medium tracking-[.15em] uppercase text-white/65 mb-1.5', props.class)"
  >
    <slot />
  </label>
</template>
