<template>
  <div class="yui-audio-player" :data-testid="props.dataTestid">
    <audio
      :key="props.src"
      ref="audio"
      :src="props.src || undefined"
      preload="metadata"
      @durationchange="updateTime"
      @timeupdate="updateTime"
      @play="playing = true"
      @pause="playing = false"
      @ended="onEnded"
      @error="onError"
    />
    <button
      type="button"
      class="yui-audio-player__toggle"
      :disabled="!props.src || failed"
      :aria-label="playing ? 'Пауза' : 'Воспроизвести'"
      @click="togglePlayback"
    >
      <span
        class="yui-audio-player__glyph"
        :class="
          playing
            ? 'yui-audio-player__glyph--pause'
            : 'yui-audio-player__glyph--play'
        "
        aria-hidden="true"
      />
    </button>
    <div class="yui-audio-player__timeline">
      <input
        class="yui-audio-player__seek"
        type="range"
        min="0"
        :max="duration || 1"
        :value="position"
        :style="{ '--audio-progress': progress }"
        step="0.1"
        :disabled="!duration || failed"
        aria-label="Позиция воспроизведения"
        :aria-valuetext="`${formatTime(position)} из ${formatTime(duration)}`"
        @input="seek"
      />
      <div class="yui-audio-player__time">
        <span>{{ formatTime(position) }}</span>
        <span>{{ formatTime(duration) }}</span>
      </div>
    </div>
    <p v-if="failed" class="yui-audio-player__error" role="status">
      Не удалось воспроизвести запись
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{ src?: string; dataTestid?: string }>(),
  { dataTestid: 'AudioPlayer' }
);
const emit = defineEmits<{ error: [] }>();
const audio = ref<HTMLAudioElement>();
const playing = ref(false);
const failed = ref(false);
const position = ref(0);
const duration = ref(0);
const progress = computed(
  () =>
    `${duration.value ? Math.min(position.value / duration.value, 1) * 100 : 0}%`
);

onBeforeUnmount(() => audio.value?.pause());

watch(
  () => props.src,
  () => {
    audio.value?.pause();
    playing.value = false;
    failed.value = false;
    position.value = 0;
    duration.value = 0;
  }
);

/** Форматирует позицию и длительность записи. */
function formatTime(seconds: number): string {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Синхронизирует шкалу со временем плеера. */
function updateTime(): void {
  const element = audio.value;
  if (!element) return;
  position.value = element.currentTime;
  duration.value = Number.isFinite(element.duration) ? element.duration : 0;
}

/** Перематывает запись на выбранную позицию. */
function seek(event: Event): void {
  const input = event.target as HTMLInputElement;
  const element = audio.value;
  if (!element || !duration.value) return;
  element.currentTime = Math.min(input.valueAsNumber, duration.value);
  updateTime();
}

/** Начинает воспроизведение или ставит запись на паузу. */
async function togglePlayback(): Promise<void> {
  const element = audio.value;
  if (!element) return;
  if (!element.paused) {
    element.pause();
    return;
  }
  try {
    await element.play();
  } catch (error) {
    if (
      element === audio.value &&
      (!(error instanceof DOMException) || error.name !== 'AbortError')
    ) {
      onError();
    }
  }
}

/** Возвращает запись к началу после прослушивания. */
function onEnded(): void {
  if (audio.value) audio.value.currentTime = 0;
  playing.value = false;
  updateTime();
}

/** Сообщает о недоступности текущего источника. */
function onError(): void {
  if (failed.value) return;
  failed.value = true;
  playing.value = false;
  emit('error');
}
</script>

<style scoped lang="scss">
.yui-audio-player {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  align-items: center;
  gap: 8px 12px;
  width: 100%;
  padding: 12px;
  border: 1px solid var(--border-table);
  border-radius: 12px;
  color: var(--text-primary);
  background: var(--surface-input-primary);

  audio {
    display: none;
  }

  &__toggle {
    display: grid;
    width: 44px;
    height: 44px;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: var(--text-link);
    color: var(--surface-input-primary);
    cursor: pointer;

    &:disabled {
      background: var(--surface-disabled);
      color: var(--text-secondary);
      cursor: default;
    }

    &:focus-visible {
      outline: 2px solid var(--text-link);
      outline-offset: 3px;
    }
  }

  &__timeline {
    display: grid;
    gap: 4px;
  }

  &__glyph {
    display: block;
    width: 16px;
    height: 16px;

    &--play {
      background: currentColor;
      clip-path: polygon(20% 0, 100% 50%, 20% 100%);
    }

    &--pause {
      border-inline: 5px solid currentColor;
    }
  }

  &__seek {
    appearance: none;
    width: 100%;
    height: 22px;
    margin: 0;
    background: transparent;
    cursor: pointer;

    &::-webkit-slider-runnable-track {
      height: 4px;
      border-radius: 2px;
      background: linear-gradient(
        to right,
        var(--text-link) var(--audio-progress),
        var(--border-table) var(--audio-progress)
      );
    }

    &::-webkit-slider-thumb {
      appearance: none;
      width: 14px;
      height: 14px;
      margin-top: -5px;
      border-radius: 50%;
      background: var(--text-link);
    }

    &::-moz-range-track {
      height: 4px;
      border-radius: 2px;
      background: var(--border-table);
    }

    &::-moz-range-progress {
      height: 4px;
      border-radius: 2px;
      background: var(--text-link);
    }

    &::-moz-range-thumb {
      width: 14px;
      height: 14px;
      border: 0;
      border-radius: 50%;
      background: var(--text-link);
    }

    &:disabled {
      cursor: default;
      opacity: 0.45;
    }
  }

  &__time {
    display: flex;
    justify-content: space-between;
    color: var(--text-secondary);
    font-variant-numeric: tabular-nums;
    font-size: 12px;
    line-height: 16px;
  }

  &__error {
    grid-column: 1 / -1;
    margin: 0;
    font-size: 14px;
  }
}
</style>
