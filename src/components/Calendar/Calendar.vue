<template>
  <DatePickerRange
    ref="datePickerRangeRef"
    v-if="props.isRange"
    :title="props.title"
    :min-date="props.minDate"
    :to-last-time="props.toLastTime"
    v-model:start-date="state.dateObject.start"
    v-model:end-date="state.dateObject.end"
    :disabled="props.disabled"
    :locale="props.locale"
    @click="emits('click')"
    @change="changeValues"
    :data-testid="`${props.dataTestid}-DataPickerRange`"
  />
  <DateTimePicker
    v-else-if="props.isSelectTime"
    v-model="state.date"
    :title="props.title"
    :disabled="props.disabled"
    :start-date="props.startDate"
    :end-date="props.endDate"
    :locale="props.locale"
    :is-small="props.isSmall"
    :initial-additional-hours="props.initialAdditionalHours"
    :show-today-button="props.showTodayButton"
    :data-testid="`${props.dataTestid}-DataPicker`"
    @click="emits('click')"
    @change="changeValues"
  />
  <template v-else>
    <DatePicker
      v-model="state.date"
      :title="props.title"
      :disabled="props.disabled"
      :start-date="props.startDate"
      :end-date="props.endDate"
      :locale="props.locale"
      :is-small="props.isSmall"
      :is-select-time="props.isSelectTime"
      :data-testid="`${props.dataTestid}-DataPicker`"
      @click="emits('click')"
      @change="changeValues"
    />
  </template>
</template>

<script setup lang="ts">
import { reactive, watchEffect, watch, onMounted, ref } from 'vue';

import DatePickerRange from './DatePickerRange.vue';
import DatePicker from './DatePicker.vue';
import DateTimePicker from './DateTimePicker.vue';

import type {
  IDatePickerProps,
  IRangeForDatePicker
} from './interfaces/interfaces';

const props = withDefaults(defineProps<IDatePickerProps>(), {
  dataTestid: 'Calendar'
});

const state = reactive({
  date: null as Date | string | null,
  dateObject: {
    start: null,
    end: null
  } as IRangeForDatePicker
});

const emits = defineEmits<{
  (e: 'change', value: Date | IRangeForDatePicker | null): void;
  (e: 'click'): void;
}>();

const datePickerRangeRef = ref<typeof DatePickerRange>();

const changeValues = (val: Date | IRangeForDatePicker | null): void => {
  emits('change', val);
};

watchEffect(() => (state.date = props.setDate || null));

const fillDateObject = (): IRangeForDatePicker => ({
  start: props.fromTodayTime
    ? new Date(Date.now())
    : (props.range?.start ?? null),
  end: props.range?.end ?? null
});

watch([() => props.range?.start, () => props.range?.end], () => {
  state.dateObject = fillDateObject();
  if (props.range?.start === null && props.range?.end === null) {
    datePickerRangeRef.value?.clear();
  }
});

onMounted(() => {
  if (props.isRange) {
    state.dateObject = fillDateObject();
    return;
  }
  if (props.setDate) {
    state.date = (props.setDate ?? null) as unknown as null;
  }
});
</script>
