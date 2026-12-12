<script setup lang="ts">
import { computed, ref } from 'vue';
import { parseDate, type DateValue } from '@internationalized/date';
import {
  DatePickerCalendar,
  DatePickerCell,
  DatePickerCellTrigger,
  DatePickerContent,
  DatePickerGrid,
  DatePickerGridBody,
  DatePickerGridHead,
  DatePickerGridRow,
  DatePickerHeadCell,
  DatePickerHeader,
  DatePickerHeading,
  DatePickerNext,
  DatePickerPrev,
  DatePickerRoot,
  DatePickerTrigger,
} from 'reka-ui';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-vue-next';

// v-model is 'YYYY-MM-DD', or '' when no date is chosen.
const props = defineProps<{ modelValue: string; id?: string }>();
const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const open = ref(false);
const value = computed(() => (props.modelValue ? parseDate(props.modelValue) : undefined));
const label = computed(() =>
  props.modelValue
    ? new Date(`${props.modelValue}T00:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : ''
);

function select(date: DateValue | undefined) {
  emit('update:modelValue', date ? date.toString() : '');
  open.value = false;
}

const navClass =
  'flex h-8 w-8 items-center justify-center rounded-md border border-white/15 hover:border-gold hover:text-gold cursor-pointer';
</script>

<template>
  <DatePickerRoot
    v-model:open="open"
    :model-value="value"
    locale="id-ID"
    weekday-format="short"
    @update:model-value="select"
  >
    <div class="flex gap-1.5">
      <DatePickerTrigger as-child>
        <!-- :id on the child, because reka overrides an id set on its trigger -->
        <button
          :id="id"
          type="button"
          class="flex h-10 w-full items-center gap-2.5 rounded-md border border-white/15 bg-dark/90 px-3.5 text-sm transition-colors hover:border-gold/50 cursor-pointer"
        >
          <CalendarDays class="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          <span :class="label ? 'text-cream' : 'text-white/35'">{{ label || 'Pilih tanggal' }}</span>
        </button>
      </DatePickerTrigger>
      <button
        v-if="modelValue"
        type="button"
        class="shrink-0 rounded-md border border-white/15 px-2.5 text-white/55 hover:border-gold hover:text-gold cursor-pointer"
        aria-label="Kosongkan tanggal"
        @click="select(undefined)"
      >
        <X class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>

    <DatePickerContent
      :side-offset="6"
      class="z-[80] rounded-md border border-gold/30 bg-surface p-3 text-cream shadow-2xl"
    >
      <DatePickerCalendar v-slot="{ weekDays, grid }">
        <DatePickerHeader class="flex items-center justify-between gap-3 pb-2">
          <DatePickerPrev :class="navClass" aria-label="Bulan sebelumnya">
            <ChevronLeft class="h-4 w-4" aria-hidden="true" />
          </DatePickerPrev>
          <DatePickerHeading class="text-sm font-semibold text-gold" />
          <DatePickerNext :class="navClass" aria-label="Bulan berikutnya">
            <ChevronRight class="h-4 w-4" aria-hidden="true" />
          </DatePickerNext>
        </DatePickerHeader>

        <DatePickerGrid v-for="month in grid" :key="month.value.toString()" class="border-collapse">
          <DatePickerGridHead>
            <DatePickerGridRow class="flex">
              <DatePickerHeadCell v-for="day in weekDays" :key="day" class="w-9 text-[10px] uppercase text-white/40">
                {{ day }}
              </DatePickerHeadCell>
            </DatePickerGridRow>
          </DatePickerGridHead>
          <DatePickerGridBody>
            <DatePickerGridRow v-for="(week, i) in month.rows" :key="i" class="flex">
              <DatePickerCell v-for="date in week" :key="date.toString()" :date="date">
                <DatePickerCellTrigger
                  :day="date"
                  :month="month.value"
                  class="flex h-9 w-9 items-center justify-center rounded-md text-sm cursor-pointer hover:bg-gold/15 data-[outside-view]:text-white/25 data-[today]:ring-1 data-[today]:ring-gold/60 data-[selected]:bg-gold data-[selected]:text-dark data-[selected]:font-bold"
                />
              </DatePickerCell>
            </DatePickerGridRow>
          </DatePickerGridBody>
        </DatePickerGrid>
      </DatePickerCalendar>
    </DatePickerContent>
  </DatePickerRoot>
</template>
