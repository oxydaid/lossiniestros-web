<script setup lang="ts">
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui';
import { X } from 'lucide-vue-next';
import { cn } from '@/lib/utils';
import UiButton from '@/components/ui/UiButton.vue';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    description?: string;
    maxWidthClass?: string;
    titleClass?: string;
    panelClass?: string;
    /** Only the close and cancel buttons close it, so typed input is not lost by accident. */
    persistent?: boolean;
  }>(),
  {
    title: '',
    description: '',
    maxWidthClass: 'max-w-2xl',
    titleClass: 'text-gold',
    panelClass: '',
  }
);

const emit = defineEmits<{
  'update:open': [value: boolean];
}>();

function handlePointerDownOutside(event: Event) {
  if (props.persistent) {
    event.preventDefault();
    return;
  }
  const target = event.target as HTMLElement | null;
  if (
    target?.closest('[data-reka-popper-content-wrapper]') ||
    target?.closest('[role="listbox"]') ||
    target?.closest('[data-toast-container]')
  ) {
    event.preventDefault();
  }
}
</script>

<template>
  <DialogRoot :open="open" @update:open="(v) => emit('update:open', v)">
    <DialogPortal>
      <DialogOverlay
        class="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out"
      />
      <div v-if="open" class="fixed inset-0 z-50 overflow-y-auto p-3 sm:p-6">
        <div class="flex min-h-full items-center justify-center">
          <DialogContent
            :class="
              cn(
                'relative w-full rounded-lg bg-surface border border-gold/30 p-5 sm:p-7 shadow-2xl text-cream focus:outline-none',
                props.maxWidthClass,
                props.panelClass
              )
            "
            @pointer-down-outside="handlePointerDownOutside"
            @interact-outside="handlePointerDownOutside"
            @escape-key-down="(e: Event) => props.persistent && e.preventDefault()"
          >
            <div
              v-if="title || $slots.header"
              class="flex items-start justify-between gap-4 border-b border-white/10 pb-4 mb-5"
            >
              <div class="min-w-0">
                <DialogTitle
                  v-if="title"
                  as="h3"
                  :class="cn('font-heading text-2xl sm:text-3xl uppercase leading-tight', props.titleClass)"
                >
                  {{ title }}
                </DialogTitle>
                <DialogDescription v-if="description" class="text-xs text-white/55 mt-1">
                  {{ description }}
                </DialogDescription>
                <slot name="header" />
              </div>

              <UiButton
                variant="ghost"
                size="icon"
                class="shrink-0"
                aria-label="Tutup dialog"
                @click="emit('update:open', false)"
              >
                <X class="w-4 h-4" aria-hidden="true" />
              </UiButton>
            </div>

            <slot />
          </DialogContent>
        </div>
      </div>
    </DialogPortal>
  </DialogRoot>
</template>
