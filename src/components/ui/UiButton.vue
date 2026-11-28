<script setup lang="ts">
import { computed } from 'vue';
import { cn } from '@/lib/utils';

interface Props {
  variant?: 'default' | 'outline' | 'secondary' | 'destructive' | 'ghost';
  size?: 'sm' | 'default' | 'lg' | 'icon';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  class?: string;
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'default',
  type: 'button',
  disabled: false,
  class: '',
});

const classes = computed(() =>
  cn(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-xs font-semibold tracking-wider uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/80 focus-visible:ring-offset-2 focus-visible:ring-offset-dark disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
    {
      'bg-gold text-dark hover:bg-cream': props.variant === 'default',
      'border border-white/15 bg-transparent text-cream hover:border-gold/60 hover:text-gold':
        props.variant === 'outline',
      'bg-surface2 text-cream hover:bg-surface2/80 border border-white/10':
        props.variant === 'secondary',
      'bg-red-600 text-white hover:bg-red-500': props.variant === 'destructive',
      'text-white/70 hover:bg-white/5 hover:text-cream': props.variant === 'ghost',
    },
    {
      'h-8 px-3 text-[11px]': props.size === 'sm',
      'h-10 px-4 py-2': props.size === 'default',
      'h-11 px-6': props.size === 'lg',
      'h-9 w-9 p-0': props.size === 'icon',
    },
    props.class
  )
);
</script>

<template>
  <button :type="type" :disabled="disabled" :class="classes">
    <slot />
  </button>
</template>
