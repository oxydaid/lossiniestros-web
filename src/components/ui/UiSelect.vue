<script setup lang="ts">
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from 'reka-ui';
import { Check, ChevronDown } from 'lucide-vue-next';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

const props = withDefaults(
  defineProps<{
    modelValue: string;
    options: SelectOption[];
    placeholder?: string;
    id?: string;
    disabled?: boolean;
    class?: string;
  }>(),
  {
    placeholder: 'Pilih opsi...',
    id: undefined,
    disabled: false,
    class: '',
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <SelectRoot
    :model-value="modelValue"
    :disabled="disabled"
    @update:model-value="(v) => emit('update:modelValue', String(v ?? ''))"
  >
    <SelectTrigger
      :id="id"
      :class="
        cn(
          'flex h-10 w-full items-center justify-between gap-2 rounded-md border border-white/15 bg-dark/90 px-3.5 py-2 text-sm text-cream transition-colors hover:border-gold/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:border-gold disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer',
          props.class
        )
      "
    >
      <SelectValue :placeholder="placeholder" class="truncate text-left" />
      <ChevronDown class="h-4 w-4 shrink-0 text-white/50" aria-hidden="true" />
    </SelectTrigger>

    <SelectPortal>
      <SelectContent
        position="popper"
        :side-offset="6"
        class="z-[80] max-h-64 min-w-[var(--reka-select-trigger-width)] overflow-hidden rounded-md border border-gold/30 bg-surface text-cream shadow-2xl"
      >
        <SelectViewport class="p-1">
          <SelectItem
            v-for="opt in options"
            :key="opt.value"
            :value="opt.value"
            class="relative flex w-full cursor-pointer select-none items-center justify-between gap-3 rounded-sm py-2 pl-8 pr-3 text-sm outline-none transition-colors data-[highlighted]:bg-gold/15 data-[highlighted]:text-gold data-[state=checked]:text-gold"
          >
            <span class="absolute left-2.5 flex h-3.5 w-3.5 items-center justify-center">
              <SelectItemIndicator>
                <Check class="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              </SelectItemIndicator>
            </span>

            <div class="min-w-0 flex-1">
              <SelectItemText class="block truncate font-medium">{{ opt.label }}</SelectItemText>
              <span v-if="opt.description" class="block truncate text-[11px] text-white/45">
                {{ opt.description }}
              </span>
            </div>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
