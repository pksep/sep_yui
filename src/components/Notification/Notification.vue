<template>
  <div
    popover="manual"
    :id="props.pushKey.toString()"
    :class="`push-notification-yui-kit push-notification-yui-kit_${props.type}`"
    :data-testid="props.dataTestid"
    ref="popover"
  >
    <div
      class="notification-yui-kit"
      :data-testid="`${props.dataTestid}-Notification`"
    >
      <div
        class="notification-yui-kit__block"
        :data-testid="`${props.dataTestid}-Notification-Block`"
      >
        <Icon
          :name="state.message.icon"
          class="notification-yui-kit__block-icon"
          :data-testid="`${props.dataTestid}-Notification-Icon`"
        />
        <h4
          class="notification-yui-kit__block-title"
          :data-testid="`${props.dataTestid}-Notification-Title`"
        >
          {{ state.message.title }}
        </h4>
        <span
          class="notification-yui-kit__block-text"
          :data-testid="`${props.dataTestid}-Notification-Description`"
        >
          {{ state.message.description }}
        </span>
      </div>
      <Button
        class="notification-yui-kit__exit"
        :type="ButtonTypeEnum.ghost"
        :popovertarget="props.pushKey.toString()"
        :popovertargetaction="hide"
        :data-testid="`${props.dataTestid}-Notification-Button`"
      >
        <Icon
          :name="IconNameEnum.crossSmall"
          :data-testid="`${props.dataTestid}-Notification-Icon`"
        />
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import Icon from './../Icon/Icon.vue';
import { ButtonTypeEnum } from '../Button/enum/enum';
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue';
import { IconNameEnum } from '../Icon/enum/enum';
import { useEventListener } from '@vueuse/core';
import {
  MessageTypeEnum,
  MessageTitleDefaultEnum,
  MessageIconEnum
} from './enum/enum';
import type { IPushNotificationProps } from './interface/interface';
import Button from '../Button/Button.vue';

const props = withDefaults(defineProps<IPushNotificationProps>(), {
  type: MessageTypeEnum.info,
  description: '',
  timeout: 3,
  showPopover: true,
  dataTestid: 'Notification'
});

const emits = defineEmits<{
  (e: 'close'): void;
}>();

const popover = ref<HTMLDivElement | null>(null);
let hideTimer: ReturnType<typeof setTimeout> | undefined;
let isUnmounted = false;

/** Отменяет скрытие от предыдущего открытия или удаляемого компонента. */
const clearHideTimer = (): void => {
  if (hideTimer !== undefined) {
    clearTimeout(hideTimer);
    hideTimer = undefined;
  }
};

const stopToggleListener = useEventListener(popover, 'toggle', () => {
  clearHideTimer();

  const element = popover.value;

  // Закрытие не должно создавать таймер для следующего открытия.
  if (
    isUnmounted ||
    !element?.isConnected ||
    !element.matches(':popover-open') ||
    props.timeout <= 0
  ) {
    return;
  }

  hideTimer = setTimeout(() => {
    hideTimer = undefined;

    // Элемент могли отсоединить от страницы до завершения таймера.
    if (!isUnmounted && element.isConnected) {
      element.hidePopover();
    }
  }, props.timeout * 1000);
});

const hide = (): string => {
  emits('close');
  return 'hide';
};

/** Показывает уведомление только у живого компонента, подключённого к DOM. */
const showPopover = (): void => {
  const element = popover.value;

  if (!isUnmounted && element?.isConnected) {
    element.showPopover();
  }
};

const state = reactive({
  message: {
    icon: MessageIconEnum[props.type] as unknown as IconNameEnum,
    title: props.title || MessageTitleDefaultEnum[props.type],
    description: props.description
  }
});

onMounted(() => {
  if (props.showPopover) {
    showPopover();
  }
});

onBeforeUnmount(() => {
  isUnmounted = true;
  stopToggleListener();
  clearHideTimer();
});

defineExpose({
  showPopover
});
</script>

<style lang="scss" scoped>
.push-notification-yui-kit_success {
  --text-brand: var(--status-success);
}

.push-notification-yui-kit_warning {
  --text-brand: var(--status-warning);
}

.push-notification-yui-kit_error {
  --text-brand: var(--status-error);
}

.push-notification-yui-kit_info {
  --text-brand: var(--text-brand);
}

.push-notification-yui-kit {
  outline: 0;
  border: 0;
  padding: 0;
  margin: 0 auto;
  margin-right: 15px;
  border-bottom: 2px solid;
  border-color: var(--text-brand);
  background-color: var(--surface-overlay);
  border-radius: 8px;
  color: var(--text-primary);
}

.button-yui-kit {
  padding: 0;
}

.notification-yui-kit {
  display: grid;
  grid-auto-flow: column;
  box-shadow: 0px 0px 11.2px 0px #8888880f;
  padding-top: 5px;
  padding-bottom: 3px;
  padding-left: 15px;
  padding-right: 5px;
  & .notification-yui-kit__exit {
    padding: 3px;
    min-height: auto;
    justify-self: end;
    align-self: start;
  }
}

.notification-yui-kit .notification-yui-kit__block {
  display: grid;
  justify-self: start;
  grid-template-areas:
    'a b'
    'a c';
  row-gap: 5px;
  column-gap: 15px;
  align-items: center;
  justify-content: start;
  margin-top: 15px;
  margin-bottom: 15px;
  & .notification-yui-kit__block-icon {
    grid-area: a;
    color: var(--text-brand);
  }
  & .notification-yui-kit__block-text {
    display: inline-block;
    grid-area: c;
    font-size: 12px;
  }
  & .notification-yui-kit__block-title {
    margin: 0;
    font-weight: bold;
    font-size: 14px;
    grid-area: b;
  }
}
</style>
