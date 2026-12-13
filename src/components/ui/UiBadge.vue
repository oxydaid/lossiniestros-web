<script setup lang="ts">
import { computed } from 'vue';
import { cn } from '@/lib/utils';

const props = withDefaults(
  defineProps<{
    variant?: 'default' | 'gold' | 'success' | 'warning' | 'danger' | 'muted';
    class?: string;
  }>(),
  {
    variant: 'default',
    class: '',
  }
);

const classes = computed(() =>
  cn(
    'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase',
    {
      'border-white/15 bg-white/5 text-cream/85': props.variant === 'default',
      'border-gold/40 bg-gold/15 text-gold': props.variant === 'gold',
      'border-emerald-500/40 bg-emerald-500/10 text-emerald-300': props.variant === 'success',
      'border-amber-500/40 bg-amber-500/10 text-amber-300': props.variant === 'warning',
      'border-red-500/40 bg-red-500/10 text-red-300': props.variant === 'danger',
      'border-white/15 bg-dark/60 text-white/55': props.variant === 'muted',
    },
    props.class
  )
);
</script>

<template>
  <span :class="classes">
    <slot />
  </span>
</template>
