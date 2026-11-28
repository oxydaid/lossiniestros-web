<script setup lang="ts">
import { SwitchRoot, SwitchThumb } from 'reka-ui';
import { cn } from '@/lib/utils';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    id?: string;
    disabled?: boolean;
    class?: string;
  }>(),
  {
    id: undefined,
    disabled: false,
    class: '',
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();
</script>

<template>
  <SwitchRoot
    :id="id"
    :model-value="modelValue"
    :disabled="disabled"
    :class="
      cn(
        'peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-gold data-[state=unchecked]:bg-dark',
        props.class
      )
    "
    @update:model-value="(v) => emit('update:modelValue', Boolean(v))"
  >
    <SwitchThumb
      class="pointer-events-none block h-4 w-4 rounded-full bg-cream shadow-sm transition-transform data-[state=checked]:translate-x-4 data-[state=checked]:bg-dark data-[state=unchecked]:translate-x-0.5"
    />
  </SwitchRoot>
</template>
