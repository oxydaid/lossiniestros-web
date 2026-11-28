<script setup lang="ts">
import { cn } from '@/lib/utils';

const props = withDefaults(defineProps<{ class?: string }>(), { class: '' });
</script>

<template>
  <div :class="cn('min-w-0 rounded-lg border border-white/10 bg-surface text-cream shadow-sm', props.class)">
    <slot />
  </div>
</template>
