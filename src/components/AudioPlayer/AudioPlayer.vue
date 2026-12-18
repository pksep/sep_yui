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
      <div class="yui-audio-player__waveform">
        <div class="yui-audio-player__bars" aria-hidden="true">
          <span
            v-for="(sample, index) in bars"
            :key="index"
            :class="{
              'is-played':
                duration > 0 && index < (position / duration) * bars.length
            }"
            :style="{ height: `${sample * 100}%` }"
          />
        </div>
        <input
          class="yui-audio-player__seek"
          type="range"
          min="0"
          :max="duration || 1"
          :value="position"
          step="0.1"
          :disabled="!duration || failed"
          aria-label="Позиция воспроизведения"
          :aria-valuetext="`${formatTime(position)} из ${formatTime(duration)}`"
          @input="seek"
        />
      </div>
      <div class="yui-audio-player__time">
        <span>{{ formatTime(position) }}</span>
        <span>{{ formatTime(duration) }}</span>
      </div>
    </div>
    <button
      type="button"
      class="yui-audio-player__speed"
      :disabled="!props.src || failed"
      :aria-label="`Скорость воспроизведения ${speed}×`"
      @click="changeSpeed"
    >
      {{ speed }}×
    </button>
    <p v-if="failed" class="yui-audio-player__error" role="status">
      Не удалось воспроизвести запись
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    src?: string;
    waveform?: readonly number[];
    dataTestid?: string;
  }>(),
  { dataTestid: 'AudioPlayer' }
);
const emit = defineEmits<{ error: [] }>();
const audio = ref<HTMLAudioElement>();
const playing = ref(false);
const failed = ref(false);
const position = ref(0);
const duration = ref(0);
const rates = [1, 1.5, 2] as const;
const speedIndex = ref(0);
const speed = computed(() => rates[speedIndex.value]);
const fallbackWaveform = Array.from(
  { length: 42 },
  (_, index) =>
    0.18 + Math.abs(Math.sin(index * 2.4) * Math.sin(index * 0.81)) * 0.78
);
const bars = computed(() =>
  props.waveform?.length
    ? props.waveform
        .slice(0, 80)
        .map(sample => Math.min(1, Math.max(0.13, sample)))
    : fallbackWaveform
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
  if (element.playbackRate !== speed.value) element.playbackRate = speed.value;
}

/** Переключает скорость записи между 1×, 1,5× и 2×. */
function changeSpeed(): void {
  speedIndex.value = (speedIndex.value + 1) % rates.length;
  if (audio.value) audio.value.playbackRate = speed.value;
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
  grid-template-columns: 44px minmax(0, 1fr) 42px;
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

  &__waveform {
    position: relative;
    height: 28px;
    border-radius: 4px;
    &:focus-within {
      outline: 2px solid var(--text-link);
      outline-offset: 3px;
    }
  }

  &__bars {
    display: flex;
    height: 100%;
    align-items: center;
    gap: clamp(1px, 0.45vw, 3px);
    span {
      flex: 1;
      border-radius: 4px;
      background: var(--text-secondary);
      opacity: 0.42;
      &.is-played {
        opacity: 1;
        background: var(--text-link);
      }
    }
  }

  &__seek {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
    &:disabled {
      cursor: default;
    }
  }

  &__speed {
    min-width: 42px;
    min-height: 36px;
    padding: 0;
    border: 0;
    border-radius: 16px;
    background: var(--surface-brand);
    color: var(--text-primary);
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    &:disabled {
      opacity: 0.5;
      cursor: default;
    }
    &:focus-visible {
      outline: 2px solid var(--text-link);
      outline-offset: 3px;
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
