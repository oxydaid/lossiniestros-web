<script setup lang="ts">
import { cn } from '@/lib/utils';

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    class?: string;
  }>(),
  {
    modelValue: '',
    class: '',
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <textarea
    v-bind="$attrs"
    :value="modelValue"
    :class="
      cn(
        'flex min-h-[84px] w-full rounded-md border border-white/15 bg-dark/90 px-3.5 py-2.5 text-sm text-cream placeholder:text-white/35 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:border-gold disabled:cursor-not-allowed disabled:opacity-50',
        props.class
      )
    "
    @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
  />
</template>
