<template>
  <div
    ref="mainMentionAnchorRef"
    class="editor-component"
    :class="{ 'editor-component--mentions-open': showSuggestionList }"
  >
    <div
      class="editor-component-slot"
      v-if="$slots.action && !isAttachModalOpen"
    >
      <slot name="action" />
    </div>
    <Popover
      :key="attachPopoverKey"
      v-if="props.activeAttachFile"
      isWCUse
      :options="mobileAttachOptions"
      class="mobile-item attach-file-popover"
      @close="clearActiveAttachPopover"
    >
      <template #trigger>
        <Button
          :type="ButtonTypeEnum.ghost"
          :size="SizesEnum.small"
          class="toolbar-button attach-file-button mobile-buttons"
          @click="handleAttachPopoverToggle"
        >
          <Icon :name="IconNameEnum.paperClip" />
        </Button>
      </template>
    </Popover>

    <EditorContent
      v-if="!isAttachModalOpen"
      class="editor-content"
      :editor="editor"
    />
    <ContentEditorFormattingToolbar
      v-if="!isAttachModalOpen"
      :editor="editor || null"
      :read-clipboard-text="props.readClipboardText"
    />
    <DropZone
      v-if="props.activeAttachFile && !isAttachModalOpen"
      @files-dropped="fileDropped"
    />

    <div v-if="!isAttachModalOpen" class="right-buttons">
      <slot name="mobile-right-action" />

      <Button
        :type="ButtonTypeEnum.ghost"
        :size="SizesEnum.small"
        class="toolbar-button mobile-buttons smile-button"
        @pointerdown="preserveEditorFocusForEmojiTrigger"
        @click.stop="toggleEmojiPicker"
      >
        <Icon :name="IconNameEnum.smile" />
        <div
          @click.stop
          @click.capture="handleEmojiPickerClick"
          @mousedown.capture="preserveEditorFocusForEmojiSelection"
          @pointerdown="startEmojiDrag"
          :class="pickerClasses"
          :style="emojiPickerStyle"
          :aria-hidden="!showEmojiPicker"
        >
          <EmojiStickerPicker
            v-if="isMobileLayout && hasOpenedEmojiPicker"
            :stickers="props.stickers"
            :native="true"
            :display-recent="true"
            :additional-groups="emojiAdditionalGroups"
            :group-icons="emojiGroupIcons"
            :group-names="emojiGroupNames"
            :group-order="emojiGroupOrder"
            :static-texts="emojiStaticTexts"
            @select="addEmoji"
            @select-sticker="handleStickerSelect"
            v-on-click-outside.bubble="closeEmojiPicker"
          />
        </div>
      </Button>

      <slot name="mobile-trailing-action" />

      <Button
        v-show="!disableSend"
        :type="ButtonTypeEnum.ghost"
        :size="SizesEnum.small"
        class="toolbar-button right mobile-buttons"
        @click="handleSave"
      >
        <Icon
          :name="IconNameEnum.planeRightFill"
          :width="22"
          :height="22"
          class="content-editor__save"
        />
      </Button>
    </div>

    <div v-if="!isAttachModalOpen" class="toolbar">
      <Popover
        :key="attachPopoverKey"
        v-if="props.activeAttachFile"
        isWCUse
        :options="desktopAttachOptions"
        class="attach-file-popover"
        @close="clearActiveAttachPopover"
      >
        <template #trigger>
          <Button
            :type="ButtonTypeEnum.ghost"
            :size="SizesEnum.small"
            class="toolbar-button attach-file-button"
            @click="handleAttachPopoverToggle"
          >
            <Icon :name="IconNameEnum.paperClip" :width="16" :height="16" />
          </Button>
        </template>
      </Popover>

      <Button
        :type="ButtonTypeEnum.ghost"
        :size="SizesEnum.small"
        class="toolbar-button smile-button"
        @pointerdown="preserveEditorFocusForEmojiTrigger"
        @click.stop="toggleEmojiPicker"
      >
        <Icon :name="IconNameEnum.smile" :width="16" :height="16" />
        <div
          @click.stop
          @click.capture="handleEmojiPickerClick"
          @mousedown.capture="preserveEditorFocusForEmojiSelection"
          @pointerdown="startEmojiDrag"
          :class="pickerClasses"
          :style="emojiPickerStyle"
          :aria-hidden="!showEmojiPicker"
        >
          <EmojiStickerPicker
            v-if="!isMobileLayout && hasOpenedEmojiPicker"
            :stickers="props.stickers"
            :native="true"
            :display-recent="true"
            :additional-groups="emojiAdditionalGroups"
            :group-icons="emojiGroupIcons"
            :group-names="emojiGroupNames"
            :group-order="emojiGroupOrder"
            :static-texts="emojiStaticTexts"
            @select="addEmoji"
            @select-sticker="handleStickerSelect"
            v-on-click-outside.bubble="closeEmojiPicker"
          />
        </div>
      </Button>
      <Button
        v-if="props.activeSelectUser"
        :type="ButtonTypeEnum.ghost"
        class="toolbar-button"
        :size="SizesEnum.small"
        @click="toggleUserSelect"
      >
        <Icon :name="IconNameEnum.atSign" :width="16" :height="16" />
      </Button>

      <Button
        v-if="props.activeSelectSlash"
        :type="ButtonTypeEnum.ghost"
        class="toolbar-button"
        :size="SizesEnum.small"
        @click="toggleSlashSelect"
      >
        <Icon :name="IconNameEnum.slash" :width="16" :height="16" />
      </Button>

      <Button
        v-if="false"
        :disabled="!props.activeSelectUser"
        :type="ButtonTypeEnum.ghost"
        class="toolbar-button"
        :size="SizesEnum.small"
        @click="addLink"
      >
        <Icon :name="IconNameEnum.atSign" />
      </Button>

      <slot name="desktop-left-action" />

      <div
        v-if="$slots['desktop-right-action']"
        class="content-editor__desktop-right-actions"
      >
        <slot name="desktop-right-action" />
      </div>

      <Button
        :disabled="disableSend"
        class="toolbar-button right"
        :size="SizesEnum.small"
        @click="handleSave"
      >
        <Icon :name="IconNameEnum.planeRight" :width="16" :height="16" />
      </Button>
    </div>

    <Modal
      v-if="isAttachModalOpen && !props.suspended"
      :open="isAttachModalOpen"
      @close="handleAttachModalClose"
      disable-close-on-outside-click
      position="center"
      :width="
        imageEditorFile
          ? 'min(920px, calc(100vw - 32px))'
          : 'min(430px, calc(100vw - 32px))'
      "
      height="auto"
      :class="[
        'attach-modal-container',
        { 'attach-modal-container--image-editor': imageEditorFile }
      ]"
    >
      <div class="attach-modal">
        <DropZone @files-dropped="fileDropped" />

        <ImageAttachmentEditor
          v-if="imageEditorFile"
          :key="imageEditorFile.id"
          :file="imageEditorFile.file"
          @apply="handleImageEditorApply"
          @close="closeImageEditor"
        />

        <div v-show="!imageEditorFile" class="attach-modal__header">
          <Button
            :type="ButtonTypeEnum.ghost"
            :size="SizesEnum.small"
            class="attach-modal__close"
            @click="handleAttachModalClose"
          >
            <Icon :name="IconNameEnum.crossLarge" />
          </Button>
        </div>

        <div
          v-show="!imageEditorFile"
          class="attach-modal__attachments__all"
          v-if="
            pendingMediaPreviewChunks.length > 0 || pendingFileItems.length > 0
          "
        >
          <div class="attach-modal__media-groups">
            <div
              v-for="(chunk, chunkIndex) in pendingMediaPreviewChunks"
              :key="`media-chunk-${chunkIndex}`"
              :class="[
                'attach-modal__media-grid',
                `attach-modal__media-grid-${chunk.length}-item`
              ]"
            >
              <div
                v-for="item in chunk"
                :key="item.id"
                class="attach-modal__media-tile"
                :class="{
                  'attach-modal__media-tile--editable': item.canEdit
                }"
              >
                <video
                  draggable="false"
                  v-if="item.isVideo"
                  :src="item.url"
                  muted
                  playsinline
                />
                <img
                  draggable="false"
                  v-else
                  :src="item.url"
                  :alt="item.file.name"
                />
                <Button
                  v-if="item.canEdit"
                  :type="ButtonTypeEnum.ghost"
                  :size="SizesEnum.small"
                  class="attach-modal__media-tile-edit"
                  @click.stop="openImageEditor(item)"
                >
                  <Icon :name="IconNameEnum.paint" :width="16" :height="16" />
                </Button>
                <Button
                  :type="ButtonTypeEnum.ghost"
                  :size="SizesEnum.small"
                  class="attach-modal__media-tile-remove"
                  @click.stop="removePendingAttachment('media', item.index)"
                >
                  <Icon :name="IconNameEnum.trash" :width="16" :height="16" />
                </Button>
              </div>
            </div>

            <div
              v-if="pendingFileItems.length"
              class="attach-modal__attachments"
            >
              <div
                v-for="item in pendingFileItems"
                :key="item.id"
                class="attach-modal__attachment"
              >
                <div class="attach-modal__attachment-icon">
                  <Icon
                    :name="IconNameEnum.fileItem"
                    :width="18"
                    :height="18"
                  />
                </div>
                <div class="attach-modal__attachment-body">
                  <div class="attach-modal__attachment-name">
                    <span class="attach-modal__attachment-name-base">
                      {{ getFileNameBase(item.file.name) }}
                    </span>
                    <span
                      v-if="getFileNameExtension(item.file.name)"
                      class="attach-modal__attachment-name-ext"
                    >
                      {{ getFileNameExtension(item.file.name) }}
                    </span>
                  </div>
                  <div class="attach-modal__attachment-size">
                    {{ formatFileSize(item.file.size) }}
                  </div>
                </div>
                <Button
                  :type="ButtonTypeEnum.ghost"
                  :size="SizesEnum.small"
                  class="attach-modal__attachment-remove"
                  @click="removePendingAttachment(item.kind, item.index)"
                >
                  <Icon :name="IconNameEnum.trash" :width="24" :height="24" />
                </Button>
              </div>
            </div>
          </div>
        </div>
        <div
          v-show="!imageEditorFile"
          ref="modalMentionAnchorRef"
          class="attach-modal__editor"
        >
          <div class="editor-component-slot" v-if="$slots.action">
            <slot name="action" />
          </div>
          <EditorContent class="editor-content" :editor="editor" />
          <div class="attach-modal__toolbar">
            <div class="attach-modal__toolbar-left">
              <Popover
                :key="attachPopoverKey"
                isWCUse
                :disabled="!props.activeAttachFile"
                :options="desktopAttachOptions"
                class="attach-file-popover"
                @close="clearActiveAttachPopover"
              >
                <template #trigger>
                  <Button
                    :type="ButtonTypeEnum.ghost"
                    :size="SizesEnum.small"
                    class="toolbar-button attach-file-button"
                    :disabled="!props.activeAttachFile"
                    @click="handleAttachPopoverToggle"
                  >
                    <Icon
                      :name="IconNameEnum.paperClip"
                      :width="16"
                      :height="16"
                    />
                  </Button>
                </template>
              </Popover>
              <Button
                :type="ButtonTypeEnum.ghost"
                :size="SizesEnum.small"
                class="toolbar-button smile-button"
                @pointerdown="preserveEditorFocusForEmojiTrigger"
                @click.stop="toggleEmojiPicker"
              >
                <Icon :name="IconNameEnum.smile" :width="16" :height="16" />
                <div
                  @click.stop
                  @click.capture="handleEmojiPickerClick"
                  @mousedown.capture="preserveEditorFocusForEmojiSelection"
                  @pointerdown="startEmojiDrag"
                  :class="pickerClasses"
                  :style="emojiPickerStyle"
                  :aria-hidden="!showEmojiPicker"
                >
                  <EmojiStickerPicker
                    v-if="hasOpenedEmojiPicker"
                    :stickers="props.stickers"
                    :native="true"
                    :display-recent="true"
                    :additional-groups="emojiAdditionalGroups"
                    :group-icons="emojiGroupIcons"
                    :group-names="emojiGroupNames"
                    :group-order="emojiGroupOrder"
                    :static-texts="emojiStaticTexts"
                    @select="addEmoji"
                    @select-sticker="handleStickerSelect"
                    v-on-click-outside.bubble="closeEmojiPicker"
                  />
                </div>
              </Button>
              <Button
                v-if="props.activeSelectUser"
                :type="ButtonTypeEnum.ghost"
                class="toolbar-button"
                :size="SizesEnum.small"
                @click="toggleUserSelect"
              >
                <Icon :name="IconNameEnum.atSign" :width="16" :height="16" />
              </Button>
              <Button
                v-if="props.activeSelectSlash"
                :type="ButtonTypeEnum.ghost"
                class="toolbar-button"
                :size="SizesEnum.small"
                @click="toggleSlashSelect"
              >
                <Icon :name="IconNameEnum.slash" :width="16" :height="16" />
              </Button>
            </div>
            <Button
              :disabled="disableSend"
              class="toolbar-button right"
              :size="SizesEnum.small"
              @click="handleAttachModalSend"
            >
              <Icon :name="IconNameEnum.planeRight" :width="16" :height="16" />
            </Button>
          </div>
        </div>
      </div>
    </Modal>

    <input
      ref="pendingFileInputRef"
      type="file"
      multiple
      class="attach-hidden-input"
      @change="handlePendingInputChange($event, false)"
    />
    <input
      ref="pendingMediaInputRef"
      type="file"
      accept="image/*,video/*"
      multiple
      class="attach-hidden-input"
      @change="handlePendingInputChange($event, true)"
    />
  </div>

  <Teleport :to="mentionTeleportTarget">
    <div
      v-if="showSuggestionList && activeSuggestionItems.length"
      ref="mentionListRef"
      class="editor-component__mentions-portal"
    >
      <ContentEditorMentionList
        :items="activeSuggestionItems"
        :selected-index="activeSuggestionSelectedIndex"
        :variant="activeSuggestionType || 'mention'"
        is-fixed
        :position-style="mentionListStyle"
        :get-key="activeSuggestionGetKey"
        :get-label="activeSuggestionGetLabel"
        :get-subtitle="activeSuggestionGetSubtitle"
        :get-avatar-url="activeSuggestionGetAvatarUrl"
        :get-avatar-default-image="activeSuggestionGetAvatarDefaultImage"
        :get-avatar-initials="activeSuggestionGetAvatarInitials"
        :get-is-online="activeSuggestionGetIsOnline"
        @select="selectActiveSuggestionItem"
      />
    </div>
  </Teleport>

  <Teleport to="body">
    <Transition name="camera-selection-sheet">
      <div
        v-if="isCameraModalOpen"
        class="camera-selection-sheet"
        @click.self="handleCameraModalClose"
      >
        <div class="camera-selection">
          <div class="camera-selection-options">
            <Button
              :type="ButtonTypeEnum.primary"
              @click="openCameraCapture('image')"
              class="camera-selection-item"
            >
              Сделать фото
            </Button>
            <Button
              :type="ButtonTypeEnum.secondary"
              @click="openCameraCapture('video')"
              class="camera-selection-item"
            >
              Записать видео
            </Button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import {
  onBeforeUnmount,
  ref,
  watch,
  onMounted,
  nextTick,
  computed
} from 'vue';
import { EditorContent, useEditor } from '@tiptap/vue-3';
import { TextSelection } from '@tiptap/pm/state';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { TextStyle } from '@tiptap/extension-text-style';
import { ContentEditorSpellcheck } from './content-editor-spellcheck';
import {
  ContentEditorBackgroundColor,
  ContentEditorColor,
  normalizePastedContentEditorColors
} from './content-editor-colors';
import EmojiStickerPicker from './EmojiStickerPicker.vue';
import type { IStickerPickerItem } from './sticker-picker';
import {
  Extension,
  InputRule,
  Node,
  mergeAttributes,
  wrappingInputRule
} from '@tiptap/core';
import { findWrapping } from '@tiptap/pm/transform';
import Button from '../Button/Button.vue';
import Icon from '../Icon/Icon.vue';
import { SizesEnum } from '@/common/sizes';
import { IconNameEnum } from '../Icon/enum/enum';
import { ButtonTypeEnum } from '../Button/enum/enum';
import 'vue3-emoji-picker/css';
import type {
  IContentEditorEmit,
  IContentEditorProps,
  IContentEditorSlots
} from './interfaces/content-editor';
import Popover from '../Popover/Popover.vue';
import { vOnClickOutside } from '@vueuse/components';
import DropZone from './DropZone.vue';
import Modal from '../Modal/Modal.vue';
import ContentEditorMentionList from './ContentEditorMentionList.vue';
import ContentEditorFormattingToolbar from './ContentEditorFormattingToolbar.vue';
import ImageAttachmentEditor from './ImageAttachmentEditor.vue';
import {
  emojiAdditionalGroups,
  emojiGroupIcons,
  emojiGroupNames,
  emojiGroupOrder,
  emojiPickerStyle,
  emojiStaticTexts,
  isEmojiPickerSelectionAllowed,
  rememberEmojiSelection,
  resetEmojiGroupRendering,
  syncEmojiGroupControls,
  type EmojiPickerSelection
} from './emoji-picker-config';

const props = defineProps<IContentEditorProps>();
defineSlots<IContentEditorSlots>();
const modelValue = defineModel<string>();
const showEmojiPicker = ref(false);
const hasOpenedEmojiPicker = ref(false);
const isMobileLayout = ref(
  props.layout !== 'desktop' &&
    typeof window !== 'undefined' &&
    window.innerWidth <= 480
);
const attachPopoverKey = ref(0);
const emojiPickerPosition = ref({
  vertical: 'bottom' as 'top' | 'bottom',
  horizontal: 'left' as 'left' | 'right'
});
const EMOJI_PICKER_WIDTH = 359;
const EMOJI_PICKER_HEIGHT = 382;
const EMOJI_PICKER_MIN_HEIGHT = 260;
const EMOJI_PICKER_VIEWPORT_GAP = 8;
const CONTENT_EDITOR_OVERLAY_GAP = 5;
const MOBILE_CONTENT_EDITOR_OVERLAY_GAP = 10;
const emits = defineEmits<IContentEditorEmit>();
const LOG_PREFIX = '[ContentEditor]';
const MENTION_TELEPORT_ROOT_CLASS = 'editor-component__mentions-teleport-root';
const MENTION_TELEPORT_ROOT_DATA_ATTR = 'data-editor-mentions-teleport-root';

const editorDom = ref<HTMLElement | null>(null);
const mainMentionAnchorRef = ref<HTMLElement | null>(null);
const modalMentionAnchorRef = ref<HTMLElement | null>(null);
const mentionListRef = ref<HTMLDivElement | null>(null);
const mentionListStyle = ref<Record<string, string>>({});
const isCameraModalOpen = ref(false);
const isAttachModalOpen = ref(false);
const pendingFiles = ref<File[]>([]);
const pendingMediaFiles = ref<File[]>([]);
const imageEditorIndex = ref<number | null>(null);
const attachmentDrafts = new Map<
  string,
  {
    files: File[];
    mediaFiles: File[];
    open: boolean;
  }
>();

// Без ключа поведение существующих потребителей не меняется. Файлы живут
// только в памяти редактора, не выгружаются в хранилище или другой черновик.
watch(
  () => props.attachmentDraftKey,
  (key, previousKey) => {
    if (previousKey !== undefined)
      attachmentDrafts.set(previousKey, {
        files: [...pendingFiles.value],
        mediaFiles: [...pendingMediaFiles.value],
        open: isAttachModalOpen.value
      });
    const saved = key !== undefined ? attachmentDrafts.get(key) : undefined;
    pendingFiles.value = saved?.files ? [...saved.files] : [];
    pendingMediaFiles.value = saved?.mediaFiles ? [...saved.mediaFiles] : [];
    isAttachModalOpen.value = Boolean(
      saved?.open &&
        (pendingFiles.value.length || pendingMediaFiles.value.length)
    );
    imageEditorIndex.value = null;
    closeEmojiPicker();
  },
  { flush: 'sync' }
);
const currentMediaPreviewUrl = ref<string | null>(null);
const pendingMediaPreviewUrls = ref<string[]>([]);
const mentionSearch = ref<string | null>(null);
const dismissedMentionSearch = ref<string | null>(null);
const mentionSelectedIndex = ref(0);
const slashSearch = ref<string | null>(null);
const dismissedSlashSearch = ref<string | null>(null);
const slashSelectedIndex = ref(0);

let activeEmojiButton: HTMLElement | null = null;
let activeAttachButton: HTMLElement | null = null;
let draggedEmojiPicker: HTMLElement | null = null;
let emojiDragTarget: HTMLElement | null = null;
let emojiDragStartX = 0;
let emojiDragStartY = 0;
let emojiDragOffsetX = 0;
let emojiDragOffsetY = 0;
let emojiDragStartRect: DOMRect | null = null;
let frozenRecentEmojiOrder: string[] = [];
let isRecentOrderFrozen = false;

const hasPendingAttachments = computed(
  () => pendingFiles.value.length > 0 || pendingMediaFiles.value.length > 0
);

const disableSend = computed(
  () =>
    !props.activeSend && editor.value?.isEmpty && !hasPendingAttachments.value
);

const mentionItems = computed(() => props.mentionItems ?? []);
const slashItems = computed(() => props.slashItems ?? []);

const showMentionList = computed(
  () =>
    Boolean(props.activeSelectUser) &&
    mentionSearch.value !== null &&
    dismissedMentionSearch.value !== mentionSearch.value
);

const showSlashList = computed(
  () =>
    Boolean(props.activeSelectSlash) &&
    slashSearch.value !== null &&
    dismissedSlashSearch.value !== slashSearch.value
);

const activeSuggestionType = computed<'mention' | 'slash' | null>(() => {
  if (showMentionList.value) {
    return 'mention';
  }

  if (showSlashList.value) {
    return 'slash';
  }

  return null;
});

const showSuggestionList = computed(() => activeSuggestionType.value !== null);

const activeSuggestionItems = computed(() => {
  if (activeSuggestionType.value === 'mention') {
    return mentionItems.value;
  }

  if (activeSuggestionType.value === 'slash') {
    return slashItems.value;
  }

  return [];
});

const getMentionItemKey = (item: unknown, index: number): string | number =>
  props.mentionConfig?.getKey?.(item, index) ??
  props.mentionItemKey?.(item, index) ??
  index;

const getMentionItemLabel = (item: unknown): string =>
  props.mentionConfig?.getLabel?.(item) ?? props.mentionItemLabel?.(item) ?? '';

const getMentionItemSubtitle = (item: unknown): string =>
  props.mentionConfig?.getSubtitle?.(item) ??
  props.mentionItemSubtitle?.(item) ??
  '';

const getMentionItemAvatarUrl = (item: unknown): string =>
  props.mentionConfig?.getAvatarUrl?.(item) ??
  props.mentionItemAvatarUrl?.(item) ??
  '';

const getMentionItemAvatarDefaultImage = (item: unknown): string =>
  props.mentionConfig?.getAvatarDefaultImage?.(item) ??
  props.mentionItemAvatarDefaultImage?.(item) ??
  '';

const getMentionItemAvatarInitials = (item: unknown): string =>
  props.mentionConfig?.getAvatarInitials?.(item) ??
  props.mentionItemAvatarInitials?.(item) ??
  getMentionItemLabel(item);

const getMentionItemIsOnline = (item: unknown): boolean =>
  props.mentionConfig?.getIsOnline?.(item) ??
  props.mentionItemIsOnline?.(item) ??
  false;

const getSlashItemKey = (item: unknown, index: number): string | number =>
  props.slashConfig?.getKey?.(item, index) ??
  props.slashItemKey?.(item, index) ??
  index;

const getSlashItemLabel = (item: unknown): string =>
  props.slashConfig?.getLabel?.(item) ?? props.slashItemLabel?.(item) ?? '';

const getSlashItemSubtitle = (item: unknown): string =>
  props.slashConfig?.getSubtitle?.(item) ??
  props.slashItemSubtitle?.(item) ??
  '';

const getSlashItemAvatarUrl = (item: unknown): string =>
  props.slashConfig?.getAvatarUrl?.(item) ??
  props.slashItemAvatarUrl?.(item) ??
  '';

const getSlashItemAvatarDefaultImage = (item: unknown): string =>
  props.slashConfig?.getAvatarDefaultImage?.(item) ??
  props.slashItemAvatarDefaultImage?.(item) ??
  '';

const getSlashItemAvatarInitials = (item: unknown): string =>
  props.slashConfig?.getAvatarInitials?.(item) ??
  props.slashItemAvatarInitials?.(item) ??
  getSlashItemLabel(item);

const getSlashItemIsOnline = (item: unknown): boolean =>
  props.slashConfig?.getIsOnline?.(item) ??
  props.slashItemIsOnline?.(item) ??
  false;

const activeSuggestionSelectedIndex = computed(() =>
  activeSuggestionType.value === 'slash'
    ? slashSelectedIndex.value
    : mentionSelectedIndex.value
);

const activeSuggestionGetKey = (
  item: unknown,
  index: number
): string | number =>
  activeSuggestionType.value === 'slash'
    ? getSlashItemKey(item, index)
    : getMentionItemKey(item, index);

const activeSuggestionGetLabel = (item: unknown): string =>
  activeSuggestionType.value === 'slash'
    ? getSlashItemLabel(item)
    : getMentionItemLabel(item);

const activeSuggestionGetSubtitle = (item: unknown): string =>
  activeSuggestionType.value === 'slash'
    ? getSlashItemSubtitle(item)
    : getMentionItemSubtitle(item);

const activeSuggestionGetAvatarUrl = (item: unknown): string =>
  activeSuggestionType.value === 'slash'
    ? getSlashItemAvatarUrl(item)
    : getMentionItemAvatarUrl(item);

const activeSuggestionGetAvatarDefaultImage = (item: unknown): string =>
  activeSuggestionType.value === 'slash'
    ? getSlashItemAvatarDefaultImage(item)
    : getMentionItemAvatarDefaultImage(item);

const activeSuggestionGetAvatarInitials = (item: unknown): string =>
  activeSuggestionType.value === 'slash'
    ? getSlashItemAvatarInitials(item)
    : getMentionItemAvatarInitials(item);

const activeSuggestionGetIsOnline = (item: unknown): boolean =>
  activeSuggestionType.value === 'slash'
    ? getSlashItemIsOnline(item)
    : getMentionItemIsOnline(item);

const pickerClasses = computed(() => [
  'emoji-picker',
  `emoji-picker-${emojiPickerPosition.value.vertical}`,
  `emoji-picker-${emojiPickerPosition.value.horizontal}`,
  showEmojiPicker.value ? 'emoji-picker--open' : ''
]);

const desktopAttachOptions = computed(() => [
  {
    value: 'Фото или видео',
    function: () => attachFile(true),
    iconName: IconNameEnum.image
  },
  {
    value: 'Файл',
    function: () => attachFile(false),
    iconName: IconNameEnum.file
  },
  ...(props.attachmentActions ?? [])
]);

const mobileAttachOptions = computed(() => [
  {
    value: 'Камера',
    function: openCameraModal,
    iconName: IconNameEnum.camera
  },
  ...desktopAttachOptions.value
]);

const pendingAttachmentItems = computed(() => [
  ...pendingMediaFiles.value.map((file, index) => ({
    id: `media-${file.name}-${file.lastModified}-${index}`,
    file,
    kind: 'media' as const,
    index
  })),
  ...pendingFiles.value.map((file, index) => ({
    id: `file-${file.name}-${file.lastModified}-${index}`,
    file,
    kind: 'file' as const,
    index
  }))
]);

const pendingFileItems = computed(() =>
  pendingAttachmentItems.value.filter(item => item.kind === 'file')
);

const pendingMediaPreviewItems = computed(() =>
  pendingMediaFiles.value
    .map((file, index) => ({
      id: `media-preview-${file.name}-${file.lastModified}-${index}`,
      file,
      index,
      url: pendingMediaPreviewUrls.value[index] || '',
      isVideo: getMimeType(file).startsWith('video/'),
      canEdit: isEditableImageFile(file)
    }))
    .filter(item => !!item.url)
);

const chunkItems = <T,>(items: T[], chunkSize: number): T[][] => {
  const chunks: T[][] = [];

  for (let index = 0; index < items.length; index += chunkSize) {
    chunks.push(items.slice(index, index + chunkSize));
  }

  return chunks;
};

const pendingMediaPreviewChunks = computed(() =>
  chunkItems(pendingMediaPreviewItems.value, 10)
);

const imageEditorFile = computed(() => {
  if (imageEditorIndex.value === null) {
    return null;
  }

  const file = pendingMediaFiles.value[imageEditorIndex.value];

  if (!file || !isEditableImageFile(file)) {
    return null;
  }

  return {
    id: `image-editor-${file.name}-${file.lastModified}-${imageEditorIndex.value}`,
    file,
    index: imageEditorIndex.value
  };
});

const mentionAnchorRef = computed(
  () =>
    (isAttachModalOpen.value
      ? modalMentionAnchorRef.value
      : mainMentionAnchorRef.value) ?? null
);

const ensureMentionTeleportRoot = (anchor: HTMLElement): HTMLElement => {
  const container =
    anchor.parentElement ?? anchor.closest('dialog') ?? document.body;
  const referenceNode =
    anchor.parentElement === container ? anchor : container.firstChild;
  const existingRoot = Array.from(container.children).find(
    (child): child is HTMLElement =>
      child instanceof HTMLElement &&
      child.getAttribute(MENTION_TELEPORT_ROOT_DATA_ATTR) === 'true'
  );

  if (existingRoot) {
    if (
      referenceNode &&
      existingRoot !== referenceNode &&
      existingRoot.nextSibling !== referenceNode
    ) {
      container.insertBefore(existingRoot, referenceNode);
    } else if (!referenceNode && container.firstElementChild !== existingRoot) {
      container.insertBefore(existingRoot, container.firstChild);
    }

    return existingRoot;
  }

  const root = document.createElement('div');

  root.className = MENTION_TELEPORT_ROOT_CLASS;
  root.setAttribute(MENTION_TELEPORT_ROOT_DATA_ATTR, 'true');
  container.insertBefore(root, referenceNode);

  return root;
};

const mentionTeleportTarget = computed(() => {
  const anchor = mentionAnchorRef.value;

  return anchor ? ensureMentionTeleportRoot(anchor) : 'body';
});

const getTriggerContext = (
  trigger: '@' | '/'
): {
  match: RegExpMatchArray;
  matchStart: number;
  query: string;
} | null => {
  if (!editor.value) {
    return null;
  }

  const { $from } = editor.value.state.selection;
  const rangeStart = Math.max(0, $from.parentOffset - 50);
  const textBefore = $from.parent.textBetween(
    rangeStart,
    $from.parentOffset,
    null,
    '\ufffc'
  );
  const escapedTrigger = trigger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = textBefore.match(new RegExp(`${escapedTrigger}([^\\s]*)$`));

  if (!match) {
    return null;
  }

  return {
    match,
    matchStart: $from.start() + rangeStart + (match.index || 0),
    query: (match[1] || '').toLowerCase()
  };
};

const updateMentionListPosition = () => {
  if (!showSuggestionList.value || !activeSuggestionItems.value.length) {
    return;
  }

  const anchor = mentionAnchorRef.value;

  if (!anchor) {
    return;
  }

  const rect = anchor.getBoundingClientRect();
  const viewportPadding = 12;
  const gap = isAttachModalOpen.value ? 10 : 3;
  const width = Math.min(rect.width, window.innerWidth - viewportPadding * 2);
  const maxLeft = window.innerWidth - width - viewportPadding;
  const left = Math.min(Math.max(rect.left, viewportPadding), maxLeft);

  mentionListStyle.value = {
    left: `${left}px`,
    bottom: `${window.innerHeight - rect.top + gap}px`,
    width: `${width}px`
  };
};

const setActiveSuggestionSelectedIndex = (value: number): void => {
  if (activeSuggestionType.value === 'slash') {
    slashSelectedIndex.value = value;
    return;
  }

  mentionSelectedIndex.value = value;
};

const scrollActiveMentionIntoView = () => {
  nextTick(() => {
    const container = mentionListRef.value;
    const anchor = mentionAnchorRef.value;

    if (!container || !anchor) {
      return;
    }

    const activeItem = container.querySelector('[data-mention-active="true"]');

    if (!(activeItem instanceof HTMLElement)) {
      return;
    }

    const scrollHost =
      (container.firstElementChild as HTMLElement | null) ?? container;
    const scrollHostRect = scrollHost.getBoundingClientRect();
    const anchorRect = anchor.getBoundingClientRect();
    const topSafeArea = 8;
    const bottomOverlap = Math.max(scrollHostRect.bottom - anchorRect.top, 0);
    const bottomSafeArea = bottomOverlap + 8;
    const itemTop = activeItem.offsetTop;
    const itemBottom = itemTop + activeItem.offsetHeight;
    const visibleTop = scrollHost.scrollTop + topSafeArea;
    const visibleBottom =
      scrollHost.scrollTop + scrollHost.clientHeight - bottomSafeArea;

    if (itemTop < visibleTop) {
      scrollHost.scrollTop = Math.max(itemTop - topSafeArea, 0);
      return;
    }

    if (itemBottom > visibleBottom) {
      scrollHost.scrollTop =
        itemBottom - scrollHost.clientHeight + bottomSafeArea;
    }
  });
};

const isMobileViewport = (): boolean =>
  props.layout !== 'desktop' && window.innerWidth <= 480;

const isPhoneTouchViewport = (): boolean =>
  window.innerWidth <= 480 &&
  window.matchMedia('(hover: none) and (pointer: coarse)').matches;

const openCameraModal = (): void => {
  isCameraModalOpen.value = true;
};

const handleCameraModalClose = (): void => {
  isCameraModalOpen.value = false;
};

const openCameraCapture = (type: 'image' | 'video') => {
  isCameraModalOpen.value = false;
  attachFile(true, type);
};

let isPasting = false;
let orderedListExitIntent: { pos: number; timestamp: number } | null = null;

const FILE_EXTENSION_TO_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  bmp: 'image/bmp',
  heic: 'image/heic',
  heif: 'image/heif',
  mov: 'video/quicktime',
  mp4: 'video/mp4',
  m4v: 'video/x-m4v',
  webm: 'video/webm'
};

const MIME_EXTENSION_ALIASES: Record<string, string> = {
  'image/png': 'png',
  'image/x-png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/pjpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/bmp': 'bmp',
  'image/x-ms-bmp': 'bmp',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'video/quicktime': 'mov',
  'video/mp4': 'mp4',
  'video/x-m4v': 'm4v',
  'video/webm': 'webm'
};

const EDITABLE_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/bmp',
  'image/x-ms-bmp'
]);

const getFileExtension = (fileName: string): string => {
  const match = fileName.match(/\.([^.]+)$/);

  return match?.[1]?.toLowerCase() ?? '';
};

const getMimeType = (file: File): string => {
  if (file.type) {
    return file.type.toLowerCase();
  }

  const extension = getFileExtension(file.name);

  return FILE_EXTENSION_TO_MIME[extension] ?? '';
};

const getNormalizedFileName = (file: File, mimeType: string): string => {
  const trimmedName = file.name.trim();
  const fallbackExtension = MIME_EXTENSION_ALIASES[mimeType];
  const hasExtension = Boolean(getFileExtension(trimmedName));

  if (!trimmedName) {
    const baseName = mimeType.startsWith('image/')
      ? 'image'
      : mimeType.startsWith('video/')
        ? 'video'
        : 'file';

    return fallbackExtension
      ? `${baseName}-${Date.now()}.${fallbackExtension}`
      : `${baseName}-${Date.now()}`;
  }

  if (hasExtension || !fallbackExtension) {
    return trimmedName;
  }

  return `${trimmedName}.${fallbackExtension}`;
};

const getFileLogMeta = (file: File, mimeType = getMimeType(file)) => ({
  fileName: file.name,
  fileType: file.type,
  normalizedMimeType: mimeType,
  fileSize: file.size,
  lastModified: file.lastModified
});

const shouldDetachFile = (mimeType: string): boolean =>
  mimeType.startsWith('image/') || mimeType.startsWith('video/');

const isEditableImageFile = (file: File): boolean =>
  EDITABLE_IMAGE_MIME_TYPES.has(getMimeType(file));

const normalizeFile = (file: File): File => {
  const mimeType = getMimeType(file);
  const fileName = getNormalizedFileName(file, mimeType);

  console.warn(`${LOG_PREFIX} normalize file`, {
    ...getFileLogMeta(file, mimeType),
    normalizedFileName: fileName,
    shouldDetach: shouldDetachFile(mimeType)
  });

  if (
    mimeType === file.type &&
    fileName === file.name &&
    !shouldDetachFile(mimeType)
  ) {
    console.warn(
      `${LOG_PREFIX} keep original file`,
      getFileLogMeta(file, mimeType)
    );
    return file;
  }

  try {
    // Reuse the browser-managed Blob bytes instead of loading the whole media file into memory.
    const normalizedFile = new File([file], fileName, {
      type: mimeType || file.type,
      lastModified: file.lastModified
    });

    console.warn(`${LOG_PREFIX} normalized file wrapper created`, {
      ...getFileLogMeta(file, mimeType),
      normalizedFileName: fileName
    });

    return normalizedFile;
  } catch (error) {
    console.warn(`${LOG_PREFIX} failed to normalize file, using original`, {
      ...getFileLogMeta(file, mimeType),
      normalizedFileName: fileName,
      error
    });
    return file;
  }
};

const toFileList = (files: File[]): FileList => {
  const dataTransfer = new DataTransfer();

  files.forEach(file => dataTransfer.items.add(file));

  return dataTransfer.files;
};

const emitAttachFiles = async (
  files: FileList | File[],
  onlyMedia?: boolean
): Promise<void> => {
  console.warn(`${LOG_PREFIX} emitAttachFiles called`, {
    inputCount: Array.from(files).length,
    onlyMedia
  });

  const normalizedFiles = Array.from(files, normalizeFile);

  if (!normalizedFiles.length) {
    console.warn(`${LOG_PREFIX} no files after normalization`);
    return;
  }

  const isOnlyMedia =
    onlyMedia ??
    normalizedFiles.every(file => {
      const mimeType = getMimeType(file);

      return mimeType.startsWith('image/') || mimeType.startsWith('video/');
    });

  console.warn(`${LOG_PREFIX} emit normalized files`, {
    files: normalizedFiles.map(file => getFileLogMeta(file)),
    isOnlyMedia
  });

  emits('unmount-attach-file', toFileList(normalizedFiles), isOnlyMedia);
};

const queueAttachFiles = async (
  files: FileList | File[],
  onlyMedia: boolean
): Promise<void> => {
  if (props.attachmentMode === 'direct') {
    await emitAttachFiles(files, onlyMedia);
    return;
  }

  const normalizedFiles = Array.from(files, normalizeFile);

  if (!normalizedFiles.length) {
    return;
  }

  if (onlyMedia) {
    const mediaFiles = normalizedFiles.filter(file =>
      shouldDetachFile(getMimeType(file))
    );
    const regularFiles = normalizedFiles.filter(
      file => !shouldDetachFile(getMimeType(file))
    );

    if (mediaFiles.length) {
      pendingMediaFiles.value = [...pendingMediaFiles.value, ...mediaFiles];
    }

    if (regularFiles.length) {
      pendingFiles.value = [...pendingFiles.value, ...regularFiles];
    }
  } else {
    pendingFiles.value = [...pendingFiles.value, ...normalizedFiles];
  }

  isAttachModalOpen.value = true;
};

const clearPendingAttachments = (): void => {
  pendingFiles.value = [];
  pendingMediaFiles.value = [];
  imageEditorIndex.value = null;
};

const handleAttachModalClose = (): void => {
  closeEmojiPicker();
  activeAttachButton = null;
  isAttachModalOpen.value = false;
  clearPendingAttachments();
};

const removePendingAttachment = (
  kind: 'file' | 'media',
  index: number
): void => {
  if (kind === 'media') {
    const nextMediaFiles = pendingMediaFiles.value.filter(
      (_, fileIndex) => fileIndex !== index
    );
    pendingMediaFiles.value = nextMediaFiles;
    imageEditorIndex.value = null;

    if (!nextMediaFiles.length && !pendingFiles.value.length) {
      handleAttachModalClose();
    }

    return;
  }

  const nextFiles = pendingFiles.value.filter(
    (_, fileIndex) => fileIndex !== index
  );
  pendingFiles.value = nextFiles;

  if (!nextFiles.length && !pendingMediaFiles.value.length) {
    handleAttachModalClose();
  }
};

const openImageEditor = (item: {
  file: File;
  index: number;
  canEdit: boolean;
}): void => {
  if (!item.canEdit) {
    return;
  }

  closeEmojiPicker();
  imageEditorIndex.value = item.index;
};

const closeImageEditor = (): void => {
  imageEditorIndex.value = null;
};

const handleImageEditorApply = (file: File): void => {
  if (imageEditorIndex.value === null) {
    return;
  }

  const nextFiles = [...pendingMediaFiles.value];
  nextFiles[imageEditorIndex.value] = file;
  pendingMediaFiles.value = nextFiles;
  closeImageEditor();
};

const handlePendingInputChange = async (
  event: Event,
  onlyMedia: boolean
): Promise<void> => {
  const target = event.target as HTMLInputElement;

  if (!target.files?.length) {
    return;
  }

  await queueAttachFiles(target.files, onlyMedia);
  target.value = '';
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileNameBase = (name: string): string => {
  if (!name) return '';

  const lastDot = name.lastIndexOf('.');
  if (lastDot <= 0) return name;

  return name.slice(0, lastDot);
};

const getFileNameExtension = (name: string): string => {
  if (!name) return '';

  const lastDot = name.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === name.length - 1) return '';

  return name.slice(lastDot);
};

watch(
  () => pendingMediaFiles.value,
  files => {
    pendingMediaPreviewUrls.value.forEach(url => URL.revokeObjectURL(url));
    pendingMediaPreviewUrls.value = files.map(file =>
      URL.createObjectURL(file)
    );
  },
  { deep: true }
);

watch(
  () => pendingMediaFiles.value[0],
  (file, previousFile) => {
    if (currentMediaPreviewUrl.value) {
      URL.revokeObjectURL(currentMediaPreviewUrl.value);
      currentMediaPreviewUrl.value = null;
    }

    if (!file || file === previousFile) {
      return;
    }

    currentMediaPreviewUrl.value = URL.createObjectURL(file);
  }
);

const SpanNode = Node.create({
  name: 'spanNode',
  inline: true,
  group: 'inline',
  atom: true,
  selectable: false,
  addAttributes() {
    return {
      class: { default: 'link' },
      content: { default: '' },
      userId: {
        default: null,
        parseHTML: element => element.getAttribute('data-user-id'),
        renderHTML: attributes => {
          if (!attributes.userId) {
            return {};
          }
          return { 'data-user-id': attributes.userId };
        }
      }
    };
  },
  parseHTML() {
    return [{ tag: 'span[data-span]' }];
  },
  renderHTML({
    node,
    HTMLAttributes
  }: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    node: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    HTMLAttributes: Record<string, any>;
  }) {
    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-span': '',
        contenteditable: 'false',
        class: node?.attrs.class
      }),
      node?.attrs.content
    ];
  }
});

const dashBulletListInputRegex = /^\s*([-\u2013\u2014])\s$/;
const lineStartBulletListInputRegex = /^([-\u2013\u2014])\s$/;
const lineStartOrderedListInputRegex = /^(\d+)\.\s$/;

const findListMarkerAfterHardBreak = (text: string, markerRegex: RegExp) => {
  const lineBreakIndex = text.lastIndexOf('\n');

  if (lineBreakIndex === -1) {
    return null;
  }

  const markerText = text.slice(lineBreakIndex + 1);
  const match = markerText.match(markerRegex);

  if (!match) {
    return null;
  }

  return {
    index: lineBreakIndex + 1,
    text: markerText,
    data: {
      match
    }
  };
};

const createHardBreakListInputRule = ({
  listTypeName,
  find,
  getAttributes
}: {
  listTypeName: 'bulletList' | 'orderedList';
  find: (text: string) => ReturnType<typeof findListMarkerAfterHardBreak>;
  getAttributes?: (match: RegExpMatchArray) => Record<string, unknown>;
}) =>
  new InputRule({
    find,
    handler: ({ state, range, match }) => {
      const listType = state.schema.nodes[listTypeName];

      if (!listType) {
        return null;
      }

      const markerFrom = range.from;
      const hardBreakFrom = markerFrom - 1;
      const $markerStart = state.doc.resolve(markerFrom);

      if ($markerStart.nodeBefore?.type.name !== 'hardBreak') {
        return null;
      }

      const attrs =
        getAttributes?.(match.data?.match as RegExpMatchArray) ?? {};
      let tr = state.tr.delete(range.from, range.to);

      tr = tr.delete(hardBreakFrom, hardBreakFrom + 1);

      try {
        tr = tr.split(hardBreakFrom);
      } catch {
        return null;
      }

      const paragraphPos = Math.min(hardBreakFrom + 2, tr.doc.content.size);
      const blockRange = tr.doc.resolve(paragraphPos).blockRange();
      const wrapping = blockRange && findWrapping(blockRange, listType, attrs);

      if (!wrapping) {
        return null;
      }

      tr = tr.wrap(blockRange, wrapping);

      const selectionPos = Math.min(hardBreakFrom + 4, tr.doc.content.size);

      tr = tr.setSelection(TextSelection.near(tr.doc.resolve(selectionPos)));
    }
  });

const ContentEditorListInputRules = Extension.create({
  name: 'contentEditorListInputRules',

  addInputRules() {
    const bulletListType = this.editor.schema.nodes.bulletList;

    if (!bulletListType) {
      return [];
    }

    return [
      wrappingInputRule({
        find: dashBulletListInputRegex,
        type: bulletListType
      }),
      createHardBreakListInputRule({
        listTypeName: 'bulletList',
        find: text =>
          findListMarkerAfterHardBreak(text, lineStartBulletListInputRegex)
      }),
      createHardBreakListInputRule({
        listTypeName: 'orderedList',
        find: text =>
          findListMarkerAfterHardBreak(text, lineStartOrderedListInputRegex),
        getAttributes: match => ({ start: Number(match[1]) })
      })
    ];
  }
});

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      link: false,
      heading: false,
      blockquote: false,
      codeBlock: false
    }),
    Link.configure({
      openOnClick: false,
      HTMLAttributes: { class: 'link' }
    }),
    Placeholder.configure({
      placeholder: 'Начните печатать...',
      emptyEditorClass: 'is-editor-empty'
    }),
    TextStyle,
    ContentEditorColor.configure({ types: ['textStyle'] }),
    ContentEditorBackgroundColor.configure({ types: ['textStyle'] }),
    ContentEditorSpellcheck,
    SpanNode,
    ContentEditorListInputRules
  ],
  content: modelValue.value,
  editorProps: {
    transformPastedHTML: normalizePastedContentEditorColors,
    handlePaste(_, event) {
      const clipboardData = event.clipboardData;
      if (!clipboardData) return false;

      if (clipboardData.files.length > 0 && props.activeAttachFile) {
        event.preventDefault();
        event.stopPropagation();

        if (isPasting) {
          return true;
        }

        isPasting = true;

        void queueAttachFiles(clipboardData.files, true);

        setTimeout(() => {
          isPasting = false;
        }, 200);

        return true;
      }

      return false;
    }
  },
  onUpdate: ({ editor }) => {
    modelValue.value = editor.getHTML();

    const mentionContext = props.activeSelectUser
      ? getTriggerContext('@')
      : null;
    const slashContext = props.activeSelectSlash
      ? getTriggerContext('/')
      : null;

    if (mentionContext) {
      if (mentionSearch.value !== mentionContext.query) {
        mentionSelectedIndex.value = 0;
      }

      mentionSearch.value = mentionContext.query;
      emits('mention-change', mentionContext.query);
      slashSearch.value = null;
      dismissedSlashSearch.value = null;
      emits('slash-change', null);
    } else if (slashContext) {
      if (slashSearch.value !== slashContext.query) {
        slashSelectedIndex.value = 0;
      }

      slashSearch.value = slashContext.query;
      emits('slash-change', slashContext.query);
      mentionSearch.value = null;
      dismissedMentionSearch.value = null;
      emits('mention-change', null);
    } else {
      mentionSearch.value = null;
      dismissedMentionSearch.value = null;
      emits('mention-change', null);
      slashSearch.value = null;
      dismissedSlashSearch.value = null;
      emits('slash-change', null);
    }
  },
  parseOptions: { preserveWhitespace: true }
});

watch(modelValue, newVal => {
  if (editor?.value && newVal !== editor.value.getHTML()) {
    editor.value.commands.setContent(newVal ?? '', {
      parseOptions: { preserveWhitespace: true }
    });
  }
});

watch(activeSuggestionItems, items => {
  if (!items.length) {
    mentionSelectedIndex.value = 0;
    slashSelectedIndex.value = 0;
    mentionListStyle.value = {};
    return;
  }

  if (activeSuggestionSelectedIndex.value >= items.length) {
    setActiveSuggestionSelectedIndex(items.length - 1);
  }

  if (showSuggestionList.value) {
    nextTick(() => {
      updateMentionListPosition();
      scrollActiveMentionIntoView();
    });
  }
});

watch([mentionSelectedIndex, slashSelectedIndex], () => {
  if (showSuggestionList.value) {
    nextTick(() => {
      updateMentionListPosition();
      scrollActiveMentionIntoView();
    });
  }
});

watch(showSuggestionList, isOpen => {
  if (!isOpen) {
    mentionSelectedIndex.value = 0;
    slashSelectedIndex.value = 0;
    mentionListStyle.value = {};
    return;
  }

  closeEmojiPicker();

  if (activeSuggestionType.value === 'slash') {
    dismissedSlashSearch.value = null;
  } else {
    dismissedMentionSearch.value = null;
  }

  nextTick(() => {
    updateMentionListPosition();
    scrollActiveMentionIntoView();
  });
});

watch(
  () => isAttachModalOpen.value,
  () => {
    if (showSuggestionList.value) {
      nextTick(() => updateMentionListPosition());
    }
  }
);

watch(isCameraModalOpen, isOpen => {
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

const addLink = (): void => {
  if (!editor?.value) return;
  const url = prompt('Enter URL:');
  if (url) {
    editor.value
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href: url, class: 'link' })
      .run();
  }
};

const addEmoji = (emoji: EmojiPickerSelection): void => {
  if (!editor?.value || !isEmojiPickerSelectionAllowed(emoji)) return;
  rememberEmojiSelection(emoji);
  editor.value.chain().focus().insertContent(emoji.i).run();
  nextTick(() => {
    applyFrozenRecentOrder();

    if (isMobileViewport()) {
      editor.value?.view.focus();
    }
  });
};

const attachFile = async (
  onlyMedia: boolean = false,
  cameraType?: 'image' | 'video'
): Promise<void> => {
  if (!editor?.value) return;
  const input = document.createElement('input');
  input.type = 'file';
  if (cameraType) {
    if (cameraType === 'video') {
      input.accept = 'video/*';
    } else if (cameraType === 'image') {
      input.accept = 'image/*';
    } else {
      input.accept = 'image/*,video/*';
    }
    input.capture = 'environment';
    input.multiple = false;
  } else {
    input.multiple = true;
    if (onlyMedia) {
      input.accept = 'image/*,video/*';
    }
  }
  input.onchange = () => {
    if (!input?.files) return;

    if (isMobileViewport()) {
      void emitAttachFiles(input.files, onlyMedia || Boolean(cameraType));
      return;
    }

    void queueAttachFiles(input.files, onlyMedia);
  };
  input.click();
};

const fileDropped = (payload: { files: File[]; onlyMedia: boolean }): void => {
  console.warn(
    `${LOG_PREFIX} fileDropped event received`,
    payload.files.map(file => getFileLogMeta(file))
  );
  void queueAttachFiles(payload.files, payload.onlyMedia);
};

const handleAttachModalSend = (): void => {
  if (!editor?.value) {
    return;
  }

  emits('unmount-send', {
    content: editor.value.getHTML(),
    files: pendingFiles.value.length
      ? toFileList(pendingFiles.value)
      : undefined,
    mediaFiles: pendingMediaFiles.value.length
      ? toFileList(pendingMediaFiles.value)
      : undefined
  });

  isAttachModalOpen.value = false;
  clearPendingAttachments();
  closeEmojiPicker();
  editor.value.chain().focus();
};

const handleSave = (): void => {
  if (!editor?.value) {
    return;
  }

  if (hasPendingAttachments.value) {
    handleAttachModalSend();
    return;
  }

  emits('unmount-send', { content: editor.value.getHTML() });
  editor.value.chain().focus();
};

const addSpanLink = (content: string, attrs?: Record<string, string>): void => {
  if (!editor?.value) return;

  const context = getTriggerContext('@');

  if (context) {
    editor.value
      .chain()
      .focus()
      .insertContentAt(
        {
          from: context.matchStart,
          to: editor.value.state.selection.$from.pos
        },
        {
          type: 'spanNode',
          attrs: { content, class: 'link', ...attrs }
        }
      )
      .run();
  } else {
    editor.value
      .chain()
      .focus()
      .insertContent({
        type: 'spanNode',
        attrs: { content, class: 'link', ...attrs }
      })
      .run();
  }
};

const insertTriggerText = (trigger: '@' | '/', content: string): void => {
  if (!editor?.value) {
    return;
  }

  const context = getTriggerContext(trigger);

  if (context) {
    editor.value
      .chain()
      .focus()
      .insertContentAt(
        {
          from: context.matchStart,
          to: editor.value.state.selection.$from.pos
        },
        content
      )
      .run();
    return;
  }

  editor.value.chain().focus().insertContent(content).run();
};

const clearMentionState = (): void => {
  mentionSearch.value = null;
  dismissedMentionSearch.value = null;
  mentionSelectedIndex.value = 0;
  emits('mention-change', null);
};

const clearSlashState = (): void => {
  slashSearch.value = null;
  dismissedSlashSearch.value = null;
  slashSelectedIndex.value = 0;
  emits('slash-change', null);
};

const selectMentionItem = (item: unknown): void => {
  const getInsertLabel =
    props.mentionConfig?.getInsertLabel ?? props.mentionInsertLabel;

  if (!getInsertLabel) {
    return;
  }

  const content = getInsertLabel(item);

  if (!content) {
    return;
  }

  addSpanLink(
    content,
    (props.mentionConfig?.getInsertAttrs ?? props.mentionInsertAttrs)?.(item)
  );
  clearMentionState();
};

const selectSlashItem = (item: unknown): void => {
  const getInsertLabel =
    props.slashConfig?.getInsertLabel ?? props.slashInsertLabel;

  if (!getInsertLabel) {
    return;
  }

  const content = getInsertLabel(item);

  if (!content) {
    return;
  }

  insertTriggerText('/', content);
  clearSlashState();
};

const selectActiveSuggestionItem = (item: unknown): void => {
  if (activeSuggestionType.value === 'slash') {
    selectSlashItem(item);
    return;
  }

  selectMentionItem(item);
};

const toggleUserSelect = (): void => {
  if (!editor?.value) return;

  closeEmojiPicker();

  const context = getTriggerContext('@');

  if (context) {
    editor.value
      .chain()
      .focus()
      .deleteRange({
        from: context.matchStart,
        to: editor.value.state.selection.$from.pos
      })
      .run();
  } else {
    editor.value.chain().focus().insertContent('@').run();
  }
};

const toggleSlashSelect = (): void => {
  if (!editor?.value) return;

  closeEmojiPicker();

  const context = getTriggerContext('/');

  if (context) {
    editor.value
      .chain()
      .focus()
      .deleteRange({
        from: context.matchStart,
        to: editor.value.state.selection.$from.pos
      })
      .run();
  } else {
    editor.value.chain().focus().insertContent('/').run();
  }
};

const focus = (): void => {
  if (!editor?.value) return;
  editor.value.chain().focus();
};

const getContentEditorOverlayPosition = (
  anchorRect: DOMRect,
  overlayWidth: number,
  overlayHeight: number
) => {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const availableAbove =
    anchorRect.top - EMOJI_PICKER_VIEWPORT_GAP - CONTENT_EDITOR_OVERLAY_GAP;
  const availableBelow =
    viewportHeight -
    EMOJI_PICKER_VIEWPORT_GAP -
    anchorRect.bottom -
    CONTENT_EDITOR_OVERLAY_GAP;
  const vertical =
    availableAbove >= overlayHeight || availableAbove >= availableBelow
      ? 'top'
      : 'bottom';
  const horizontal =
    anchorRect.left + overlayWidth <= viewportWidth - EMOJI_PICKER_VIEWPORT_GAP
      ? 'left'
      : 'right';
  const preferredTop =
    vertical === 'top'
      ? anchorRect.top - CONTENT_EDITOR_OVERLAY_GAP - overlayHeight
      : anchorRect.bottom + CONTENT_EDITOR_OVERLAY_GAP;
  const preferredLeft =
    horizontal === 'left' ? anchorRect.left : anchorRect.right - overlayWidth;
  const maxTop = Math.max(
    EMOJI_PICKER_VIEWPORT_GAP,
    viewportHeight - EMOJI_PICKER_VIEWPORT_GAP - overlayHeight
  );
  const maxLeft = Math.max(
    EMOJI_PICKER_VIEWPORT_GAP,
    viewportWidth - EMOJI_PICKER_VIEWPORT_GAP - overlayWidth
  );

  return {
    vertical,
    horizontal,
    top: Math.min(Math.max(preferredTop, EMOJI_PICKER_VIEWPORT_GAP), maxTop),
    left: Math.min(Math.max(preferredLeft, EMOJI_PICKER_VIEWPORT_GAP), maxLeft)
  } as const;
};

const updateEmojiPosition = (buttonEl: HTMLElement): void => {
  if (!buttonEl) return;

  const anchorRect = buttonEl.getBoundingClientRect();
  const mobileEditorRect = isMobileViewport()
    ? buttonEl
        .closest<HTMLElement>('.editor-component')
        ?.getBoundingClientRect()
    : undefined;
  const positionAnchorRect = mobileEditorRect || anchorRect;
  const overlayGap = mobileEditorRect
    ? MOBILE_CONTENT_EDITOR_OVERLAY_GAP
    : CONTENT_EDITOR_OVERLAY_GAP;
  const pickerWrapper = buttonEl.querySelector<HTMLElement>('.emoji-picker');
  const picker = buttonEl.querySelector<HTMLElement>('.v3-emoji-picker');
  const availablePickerHeight = Math.max(
    positionAnchorRect.top - EMOJI_PICKER_VIEWPORT_GAP - overlayGap,
    window.innerHeight -
      EMOJI_PICKER_VIEWPORT_GAP -
      positionAnchorRect.bottom -
      overlayGap
  );
  const preferredPickerHeight = Math.min(
    EMOJI_PICKER_HEIGHT,
    Math.max(EMOJI_PICKER_MIN_HEIGHT, availablePickerHeight)
  );

  pickerWrapper?.style.setProperty(
    '--emoji-picker-height',
    `${preferredPickerHeight}px`
  );

  const pickerWidth =
    picker?.offsetWidth ||
    Math.min(
      EMOJI_PICKER_WIDTH,
      window.innerWidth - EMOJI_PICKER_VIEWPORT_GAP * 2
    );
  const pickerHeight =
    picker?.offsetHeight ||
    Math.min(
      EMOJI_PICKER_HEIGHT,
      window.innerHeight - EMOJI_PICKER_VIEWPORT_GAP * 2
    );
  const position = mobileEditorRect
    ? {
        vertical: 'top' as const,
        horizontal: 'left' as const,
        top: Math.max(
          EMOJI_PICKER_VIEWPORT_GAP,
          mobileEditorRect.top -
            MOBILE_CONTENT_EDITOR_OVERLAY_GAP -
            pickerHeight
        ),
        left: Math.min(
          Math.max(mobileEditorRect.left, EMOJI_PICKER_VIEWPORT_GAP),
          Math.max(
            EMOJI_PICKER_VIEWPORT_GAP,
            window.innerWidth - EMOJI_PICKER_VIEWPORT_GAP - pickerWidth
          )
        )
      }
    : getContentEditorOverlayPosition(anchorRect, pickerWidth, pickerHeight);

  emojiPickerPosition.value.vertical = position.vertical;
  emojiPickerPosition.value.horizontal = position.horizontal;

  if (!pickerWrapper) return;

  pickerWrapper.style.setProperty('--emoji-picker-top', `${position.top}px`);
  pickerWrapper.style.setProperty('--emoji-picker-left', `${position.left}px`);
};

const updateAttachPopoverPosition = (buttonEl: HTMLElement): boolean => {
  const content = buttonEl
    .closest<HTMLElement>('.popover-yui-kit')
    ?.querySelector<HTMLElement>('.popover-yui-kit__content');

  if (!content || getComputedStyle(content).display === 'none') return false;

  const contentRect = content.getBoundingClientRect();

  if (!contentRect.width || !contentRect.height) return false;

  const position = getContentEditorOverlayPosition(
    buttonEl.getBoundingClientRect(),
    contentRect.width,
    contentRect.height
  );

  content.style.setProperty('position', 'fixed', 'important');
  content.style.setProperty('top', `${position.top}px`, 'important');
  content.style.setProperty('left', `${position.left}px`, 'important');
  content.style.setProperty('right', 'auto', 'important');
  content.style.setProperty('bottom', 'auto', 'important');
  content.style.setProperty('transform', 'none', 'important');

  return true;
};

const scheduleAttachPopoverPosition = (buttonEl: HTMLElement): void => {
  nextTick(() => {
    const positionWhenVisible = (attemptsRemaining: number): void => {
      if (!buttonEl.isConnected) return;

      if (updateAttachPopoverPosition(buttonEl) || attemptsRemaining <= 0) {
        return;
      }

      requestAnimationFrame(() => positionWhenVisible(attemptsRemaining - 1));
    };

    requestAnimationFrame(() => positionWhenVisible(60));
  });
};

const handleAttachPopoverToggle = (event: Event): void => {
  closeEmojiPicker();

  const buttonEl = event.currentTarget as HTMLElement;
  activeAttachButton = buttonEl;
  scheduleAttachPopoverPosition(buttonEl);
};

const clearActiveAttachPopover = (): void => {
  activeAttachButton = null;
};

const getVisibleEmojiButton = (): HTMLElement | null => {
  const buttons = mainMentionAnchorRef.value?.querySelectorAll<HTMLElement>(
    '.toolbar-button.smile-button'
  );

  return (
    [...(buttons || [])].find(button => button.getClientRects().length > 0) ||
    null
  );
};

const localizeEmojiGroupLabels = (buttonEl: HTMLElement): void => {
  syncEmojiGroupControls(buttonEl);
};

const getRecentEmojiButtons = (
  pickerWrapper: HTMLElement
): HTMLButtonElement[] => [
  ...pickerWrapper.querySelectorAll<HTMLButtonElement>(
    '#recent .v3-emojis button'
  )
];

const getRecentEmojiKey = (button: HTMLButtonElement): string =>
  button.textContent?.trim() ?? '';

const resetRecentOrderStyles = (pickerWrapper: HTMLElement): void => {
  getRecentEmojiButtons(pickerWrapper).forEach(button => {
    button.style.removeProperty('display');
    button.style.removeProperty('order');
  });
};

const preloadedEmojiPickers = new WeakSet<HTMLElement>();

// Потребитель может заранее подготовить скрытую панель в свободное время.
const preloadEmojiPicker = (): boolean => {
  const button = mainMentionAnchorRef.value?.querySelector<HTMLElement>(
    '.toolbar .smile-button'
  );
  const wrapper = button?.querySelector<HTMLElement>('.emoji-picker');
  const picker = wrapper?.querySelector<HTMLElement>('.v3-emoji-picker');
  if (!button || !wrapper || !picker || !picker.getClientRects().length) {
    return false;
  }
  if (preloadedEmojiPickers.has(wrapper)) return true;

  const initialWidth = picker.style.width;
  const initialHeight = picker.style.height;
  picker.style.width = `${EMOJI_PICKER_WIDTH}px`;
  picker.style.height = `${EMOJI_PICKER_HEIGHT}px`;
  localizeEmojiGroupLabels(button);
  const firstGroup = picker.querySelector<HTMLElement>('#smileys_people');
  const initialVisibility = firstGroup?.style.contentVisibility || '';
  if (firstGroup) {
    firstGroup.style.contentVisibility = 'visible';
    firstGroup
      .querySelectorAll<HTMLElement>('.v3-emojis button')
      .forEach(item => {
        item.getBoundingClientRect();
      });
    firstGroup.style.contentVisibility = initialVisibility;
  }
  picker.style.width = initialWidth;
  picker.style.height = initialHeight;
  preloadedEmojiPickers.add(wrapper);
  return true;
};

const resetEmojiPickerView = (pickerWrapper: HTMLElement): void => {
  resetEmojiGroupRendering(pickerWrapper);

  if (!preloadedEmojiPickers.has(pickerWrapper)) {
    pickerWrapper
      .querySelector<HTMLButtonElement>('.v3-groups .v3-group')
      ?.click();
  }

  const body = pickerWrapper.querySelector<HTMLElement>('.v3-body-inner');

  if (body) {
    const inlineScrollBehavior = body.style.scrollBehavior;

    body.style.scrollBehavior = 'auto';
    body.scrollTop = 0;

    requestAnimationFrame(() => {
      if (!body.isConnected) return;

      body.scrollTop = 0;
      body.style.scrollBehavior = inlineScrollBehavior;
    });
  }
};

const freezeRecentOrder = (pickerWrapper: HTMLElement): void => {
  if (isRecentOrderFrozen) return;

  frozenRecentEmojiOrder =
    getRecentEmojiButtons(pickerWrapper).map(getRecentEmojiKey);
  isRecentOrderFrozen = true;
};

const applyFrozenRecentOrder = (): void => {
  if (!isRecentOrderFrozen || !activeEmojiButton) return;

  const pickerWrapper =
    activeEmojiButton.querySelector<HTMLElement>('.emoji-picker');

  if (!pickerWrapper) return;

  getRecentEmojiButtons(pickerWrapper).forEach(button => {
    const frozenIndex = frozenRecentEmojiOrder.indexOf(
      getRecentEmojiKey(button)
    );

    if (frozenIndex === -1) {
      button.style.display = 'none';
      button.style.removeProperty('order');
      return;
    }

    button.style.removeProperty('display');
    button.style.order = String(frozenIndex);
  });
};

const freezeRecentOrderBeforeSelect = (event: Event): void => {
  const target = event.target;
  const pickerWrapper = event.currentTarget;

  if (
    !(target instanceof Element) ||
    !(pickerWrapper instanceof HTMLElement) ||
    !target.closest('.v3-emojis button')
  ) {
    return;
  }

  freezeRecentOrder(pickerWrapper);
};

const handleStickerSelect = (sticker: IStickerPickerItem): void => {
  emits('unmount-sticker', sticker.id);
  closeEmojiPicker();
};

const handleEmojiPickerClick = (event: Event): void => {
  freezeRecentOrderBeforeSelect(event);
};

const preserveEditorFocusForEmojiTrigger = (event: PointerEvent): void => {
  if (!isMobileViewport()) return;

  event.preventDefault();
  editor.value?.view.focus();
};

const preserveEditorFocusForEmojiSelection = (event: MouseEvent): void => {
  const target = event.target;

  if (
    !isMobileViewport() ||
    !(target instanceof Element) ||
    !target.closest('.v3-emojis button')
  ) {
    return;
  }

  event.preventDefault();
  editor.value?.view.focus();
};

const finishEmojiDrag = (): void => {
  emojiDragTarget?.classList.remove('emoji-picker--dragging');
  emojiDragTarget = null;
  emojiDragStartRect = null;
  window.removeEventListener('pointermove', handleEmojiDrag);
  window.removeEventListener('pointerup', finishEmojiDrag);
  window.removeEventListener('pointercancel', finishEmojiDrag);
};

const handleEmojiDrag = (event: PointerEvent): void => {
  if (!emojiDragTarget || !emojiDragStartRect) return;

  const deltaX = event.clientX - emojiDragStartX;
  const deltaY = event.clientY - emojiDragStartY;
  const minDeltaX = EMOJI_PICKER_VIEWPORT_GAP - emojiDragStartRect.left;
  const maxDeltaX =
    window.innerWidth - EMOJI_PICKER_VIEWPORT_GAP - emojiDragStartRect.right;
  const minDeltaY = EMOJI_PICKER_VIEWPORT_GAP - emojiDragStartRect.top;
  const maxDeltaY =
    window.innerHeight - EMOJI_PICKER_VIEWPORT_GAP - emojiDragStartRect.bottom;
  const clampedDeltaX = Math.min(Math.max(deltaX, minDeltaX), maxDeltaX);
  const clampedDeltaY = Math.min(Math.max(deltaY, minDeltaY), maxDeltaY);
  const nextX = emojiDragOffsetX + clampedDeltaX;
  const nextY = emojiDragOffsetY + clampedDeltaY;

  emojiDragTarget.style.translate = `${nextX}px ${nextY}px`;
  emojiDragTarget.dataset.dragX = String(nextX);
  emojiDragTarget.dataset.dragY = String(nextY);
};

const startEmojiDrag = (event: PointerEvent): void => {
  if (event.pointerType === 'mouse' && event.button !== 0) return;

  const target = event.target;
  const picker = event.currentTarget;

  if (!(target instanceof Element) || !(picker instanceof HTMLElement)) return;

  const isDragSurface =
    target === picker ||
    target.classList.contains('v3-emoji-picker') ||
    target.classList.contains('v3-header') ||
    target.classList.contains('v3-spacing') ||
    (target.classList.contains('v3-groups') && !target.closest('button'));

  if (!isDragSurface) return;

  event.preventDefault();
  finishEmojiDrag();

  draggedEmojiPicker = picker;
  emojiDragTarget = picker;
  emojiDragStartX = event.clientX;
  emojiDragStartY = event.clientY;
  emojiDragOffsetX = Number(picker.dataset.dragX || 0);
  emojiDragOffsetY = Number(picker.dataset.dragY || 0);
  emojiDragStartRect = picker.getBoundingClientRect();
  picker.classList.add('emoji-picker--dragging');

  window.addEventListener('pointermove', handleEmojiDrag);
  window.addEventListener('pointerup', finishEmojiDrag);
  window.addEventListener('pointercancel', finishEmojiDrag);
};

const resetEmojiDrag = (): void => {
  finishEmojiDrag();

  if (!draggedEmojiPicker) return;

  draggedEmojiPicker.style.removeProperty('translate');
  delete draggedEmojiPicker.dataset.dragX;
  delete draggedEmojiPicker.dataset.dragY;
  draggedEmojiPicker = null;
};

const toggleEmojiPicker = (event: Event): void => {
  if (showEmojiPicker.value) {
    closeEmojiPicker();
    return;
  }

  clearMentionState();
  clearSlashState();
  activeAttachButton = null;
  attachPopoverKey.value += 1;
  resetEmojiDrag();

  const btn = event.currentTarget as HTMLElement;
  activeEmojiButton = btn;
  const isFirstOpen = !hasOpenedEmojiPicker.value;
  hasOpenedEmojiPicker.value = true;
  const pickerWrapper = btn.querySelector<HTMLElement>('.emoji-picker');

  isRecentOrderFrozen = false;
  frozenRecentEmojiOrder = [];

  if (pickerWrapper) {
    if (isFirstOpen) {
      resetRecentOrderStyles(pickerWrapper);
      resetEmojiPickerView(pickerWrapper);
    }
  }

  updateEmojiPosition(btn);
  showEmojiPicker.value = true;

  nextTick(() => {
    updateEmojiPosition(btn);
    localizeEmojiGroupLabels(btn);

    const openedPickerWrapper = btn.querySelector<HTMLElement>('.emoji-picker');

    if (openedPickerWrapper) {
      freezeRecentOrder(openedPickerWrapper);
    }
  });
};

const closeEmojiPicker = (): void => {
  const pickerWrapper =
    activeEmojiButton?.querySelector<HTMLElement>('.emoji-picker');

  if (pickerWrapper) {
    resetEmojiGroupRendering(pickerWrapper);
  }

  showEmojiPicker.value = false;
  activeEmojiButton = null;
  resetEmojiDrag();
};

const handleWindowUpdate = (event?: Event): void => {
  if (
    event?.type === 'scroll' &&
    event.target instanceof Element &&
    event.target.closest('.emoji-picker')
  ) {
    return;
  }

  const nextIsMobileLayout = props.layout !== 'desktop' && isMobileViewport();

  if (isMobileLayout.value !== nextIsMobileLayout) {
    isMobileLayout.value = nextIsMobileLayout;

    if (showEmojiPicker.value) {
      nextTick(handleWindowUpdate);
    }
  }

  if (showEmojiPicker.value) {
    if (
      !activeEmojiButton?.isConnected ||
      activeEmojiButton.getClientRects().length === 0
    ) {
      activeEmojiButton = getVisibleEmojiButton();
    }

    resetEmojiDrag();

    if (activeEmojiButton) {
      updateEmojiPosition(activeEmojiButton);
      localizeEmojiGroupLabels(activeEmojiButton);
    }
  }

  if (activeAttachButton?.isConnected) {
    updateAttachPopoverPosition(activeAttachButton);
  } else {
    activeAttachButton = null;
  }

  if (showSuggestionList.value) {
    updateMentionListPosition();
  }
};

const getOrderedListCursorContext = () => {
  if (!editor.value) {
    return null;
  }

  const { selection, doc } = editor.value.state;

  if (!selection.empty) {
    return null;
  }

  const { $from } = selection;
  let listItemDepth = -1;
  let orderedListDepth = -1;

  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth);

    if (listItemDepth === -1 && node.type.name === 'listItem') {
      listItemDepth = depth;
    }

    if (node.type.name === 'orderedList') {
      orderedListDepth = depth;
      break;
    }
  }

  if (listItemDepth === -1 || orderedListDepth === -1) {
    return null;
  }

  const orderedListNode = $from.node(orderedListDepth);
  const listItemNode = $from.node(listItemDepth);
  const listItemIndex = $from.index(orderedListDepth);
  const orderedListAfter = $from.after(orderedListDepth);
  const cursorAtEndOfTextblock =
    $from.parent.isTextblock &&
    $from.parentOffset === $from.parent.content.size &&
    $from.index(listItemDepth) === listItemNode.childCount - 1;

  return {
    cursorPos: $from.pos,
    docSize: doc.content.size,
    isLastItem: listItemIndex === orderedListNode.childCount - 1,
    isAtEndOfItem: cursorAtEndOfTextblock,
    orderedListAfter
  };
};

const exitOrderedListToParagraph = () => {
  if (!editor.value) {
    return;
  }

  const context = getOrderedListCursorContext();

  if (!context) {
    return;
  }

  const { state, view } = editor.value;
  const positionAfterList = context.orderedListAfter;
  const nextNode = state.doc.resolve(positionAfterList).nodeAfter;
  let tr = state.tr;

  if (!nextNode || nextNode.type.name !== 'paragraph') {
    const paragraph = state.schema.nodes.paragraph.create();

    tr = tr.insert(positionAfterList, paragraph);
  }

  tr = tr.setSelection(
    TextSelection.near(tr.doc.resolve(positionAfterList + 1))
  );

  view.dispatch(tr.scrollIntoView());
  view.focus();
};

const isActiveList = (): boolean =>
  Boolean(
    editor.value?.isActive('orderedList') ||
      editor.value?.isActive('bulletList')
  );

const handleKeydown = (event: KeyboardEvent): void => {
  if (isMobileViewport()) {
    return;
  }

  if (event.key !== 'ArrowDown') {
    orderedListExitIntent = null;
  }

  if (showSuggestionList.value) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (activeSuggestionType.value === 'slash') {
        dismissedSlashSearch.value = slashSearch.value;
      } else {
        dismissedMentionSearch.value = mentionSearch.value;
      }
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();

      if (
        activeSuggestionSelectedIndex.value >= 0 &&
        activeSuggestionSelectedIndex.value < activeSuggestionItems.value.length
      ) {
        selectActiveSuggestionItem(
          activeSuggestionItems.value[activeSuggestionSelectedIndex.value]
        );
      }

      return;
    }

    if (
      activeSuggestionItems.value.length &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp')
    ) {
      event.preventDefault();
      event.stopPropagation();

      const delta = event.key === 'ArrowDown' ? 1 : -1;
      setActiveSuggestionSelectedIndex(
        (activeSuggestionSelectedIndex.value +
          delta +
          activeSuggestionItems.value.length) %
          activeSuggestionItems.value.length
      );
      return;
    }
  }

  if (
    event.key === 'Enter' &&
    event.shiftKey &&
    !(event.ctrlKey || event.metaKey) &&
    isActiveList()
  ) {
    event.preventDefault();
    event.stopPropagation();
    orderedListExitIntent = null;
    editor.value?.commands.splitListItem('listItem');
    return;
  }

  if (event.key === 'ArrowDown') {
    const orderedListContext = getOrderedListCursorContext();

    if (
      orderedListContext?.isLastItem &&
      orderedListContext.isAtEndOfItem &&
      orderedListContext.orderedListAfter >= orderedListContext.docSize
    ) {
      event.preventDefault();
      event.stopPropagation();

      const now = Date.now();

      if (
        orderedListExitIntent &&
        orderedListExitIntent.pos === orderedListContext.cursorPos &&
        now - orderedListExitIntent.timestamp < 1200
      ) {
        orderedListExitIntent = null;
        exitOrderedListToParagraph();
      } else {
        orderedListExitIntent = {
          pos: orderedListContext.cursorPos,
          timestamp: now
        };
      }

      return;
    }

    orderedListExitIntent = null;
  }

  if (
    !props.disableSendOnEnter &&
    event.key === 'Enter' &&
    !!event.code &&
    !(event.shiftKey || event.ctrlKey || event.metaKey)
  ) {
    event.preventDefault();
    event.stopPropagation();
    handleSave();
  }
};

const handleMobileContextMenu = (event: Event): void => {
  if (!isPhoneTouchViewport()) {
    return;
  }

  event.preventDefault();
};

onMounted(() => {
  if (!editor?.value?.view?.dom) return;
  editorDom.value = editor.value.view.dom;

  window.addEventListener('resize', handleWindowUpdate);
  window.addEventListener('scroll', handleWindowUpdate, true);
  editorDom.value.addEventListener('keydown', handleKeydown, { capture: true });
  editorDom.value.addEventListener('contextmenu', handleMobileContextMenu);
});

onBeforeUnmount(() => {
  document.body.style.overflow = '';
  resetEmojiDrag();

  editor?.value?.destroy();
  if (editorDom.value) {
    editorDom.value.removeEventListener('keydown', handleKeydown, {
      capture: true
    });
    editorDom.value.removeEventListener('contextmenu', handleMobileContextMenu);
  }

  if (currentMediaPreviewUrl.value) {
    URL.revokeObjectURL(currentMediaPreviewUrl.value);
  }

  pendingMediaPreviewUrls.value.forEach(url => URL.revokeObjectURL(url));

  window.removeEventListener('resize', handleWindowUpdate);
  window.removeEventListener('scroll', handleWindowUpdate, true);
});

defineExpose({
  addSpanLink,
  focus,
  editor,
  emitAttachFiles,
  queueAttachFiles,
  preloadEmojiPicker
});
</script>

<style>
.link:visited,
.link:active {
  color: var(--text-brand);
}

.editor-component {
  position: relative;
  background-color: var(--surface-overlay);
  border: 0.5px solid var(--border-table);
  border-radius: 20px;
  min-height: 105px;

  & .tiptap {
    padding: 20px 16px;
    outline: none;

    & * {
      margin: 0;
    }
  }
}

.toolbar,
.attach-modal__toolbar {
  display: flex;
  gap: 8px;
  height: 30px;
  margin: 0 16px 16px;
}

.attach-modal__toolbar-left {
  display: flex;
  gap: 8px;
}

.right-buttons {
  display: none;
}

.content-editor__desktop-right-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.content-editor__desktop-right-actions + .toolbar-button.right {
  margin-left: 0;
}

.toolbar-button {
  min-height: 30px !important;
  position: relative;

  & .emoji-picker {
    position: fixed;
    top: var(--emoji-picker-top, 40px);
    left: var(--emoji-picker-left, 0);
    z-index: 30;
  }

  &.right {
    margin-left: auto;
  }
}

.emoji-picker {
  contain: layout style;
  opacity: 0;
  pointer-events: none;
  user-select: none;
  will-change: opacity;

  &.emoji-picker--open {
    opacity: 1;
    pointer-events: auto;
  }

  &.emoji-picker--dragging,
  &.emoji-picker--dragging .v3-header,
  &.emoji-picker--dragging .v3-groups {
    cursor: grabbing;
  }

  & .v3-emoji-picker {
    --v3-picker-bg: var(--surface-overlay, #ffffff);
    --v3-picker-fg: var(--text-primary, #181818);
    --v3-picker-border: var(--border-table, #e7e7e7);
    --v3-picker-input-bg: var(--surface-input-secondary, #f8f9fd);
    --v3-picker-input-border: transparent;
    --v3-picker-input-focus-border: var(--border-hover, #9cbeff);
    --v3-picker-emoji-hover: var(--action-secondary-hover-bg, #f2f7ff);

    display: flex;
    width: min(359px, calc(100vw - 16px));
    height: min(var(--emoji-picker-height, 382px), calc(100dvh - 16px));
    margin: 0;
    padding: 15px;
    gap: 15px;
    overflow: hidden;
    border: 0.5px solid var(--border-table, #e7e7e7);
    border-radius: 25px;
    background: var(--surface-overlay, #ffffff);
    color: var(--text-primary, #181818);
    box-shadow: 0 4px 9.8px 0 #0000000d;
    font-family: Inter, sans-serif;
  }

  & .v3-header {
    display: flex;
    flex: 0 0 auto;
    flex-direction: column;
    gap: 15px;
    padding: 0;
    border: 0;
    cursor: grab;
  }

  & .v3-header .v3-groups {
    display: flex;
    width: 100%;
    height: 30px;
    align-items: center;
    justify-content: space-between;
    filter: none;
    touch-action: none;
  }

  & .v3-header .v3-groups .v3-group,
  & .v3-header .v3-groups .v3-group:first-child,
  & .v3-header .v3-groups .v3-group:last-child {
    display: grid;
    width: 30px;
    height: 30px;
    flex: 0 0 30px;
    place-items: center;
    padding: 0;
    border-radius: 5px;
    opacity: 0.55;
  }

  & .v3-header .v3-groups .v3-group:hover {
    opacity: 0.8;
  }

  & .v3-header .v3-groups .v3-group span,
  & .v3-header .v3-groups .v3-group span img {
    width: 30px;
    height: 30px;
  }

  & .v3-header .v3-groups .v3-group:first-child img {
    content: var(--emoji-recent-icon);
  }

  & .v3-spacing {
    display: none;
  }

  & .v3-search {
    position: relative;
    width: 100%;
    height: 40px;
  }

  & .v3-search::before {
    position: absolute;
    top: 10px;
    left: 12px;
    z-index: 1;
    width: 20px;
    height: 20px;
    background: var(--text-disabled, #b8b8b8);
    content: '';
    pointer-events: none;
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M9.58329 17.5C13.9555 17.5 17.5 13.9556 17.5 9.58332C17.5 5.21107 13.9555 1.66666 9.58329 1.66666C5.21104 1.66666 1.66663 5.21107 1.66663 9.58332C1.66663 13.9556 5.21104 17.5 9.58329 17.5Z' fill='none' stroke='black' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M18.3333 18.3333L16.6666 16.6667' fill='none' stroke='black' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
      center / contain no-repeat;
    -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M9.58329 17.5C13.9555 17.5 17.5 13.9556 17.5 9.58332C17.5 5.21107 13.9555 1.66666 9.58329 1.66666C5.21104 1.66666 1.66663 5.21107 1.66663 9.58332C1.66663 13.9556 5.21104 17.5 9.58329 17.5Z' fill='none' stroke='black' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'/%3E%3Cpath d='M18.3333 18.3333L16.6666 16.6667' fill='none' stroke='black' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
      center / contain no-repeat;
  }

  & .v3-search input {
    width: 100%;
    height: 40px;
    padding: 8px 12px 8px 42px;
    border: 0;
    border-radius: 5px;
    outline: 0;
    background: var(--surface-input-secondary, #f8f9fd);
    color: var(--text-primary, #181818);
    font-family: Inter, sans-serif;
    font-size: 14px;
    line-height: 24px;
    user-select: text;
  }

  & .v3-search input:focus {
    border: 0;
    box-shadow: inset 0 0 0 0.5px var(--border-hover, #9cbeff);
  }

  & .v3-search input::placeholder {
    color: var(--text-disabled, #b8b8b8);
    opacity: 1;
  }

  & .v3-body {
    min-height: 0;
    height: 207px;
    flex: 1 1 207px;
    padding: 0;
  }

  & .v3-body .v3-body-inner {
    height: 100%;
    padding-right: 0;
    scroll-behavior: auto !important;
    scrollbar-color: auto;
    scrollbar-width: auto;

    @supports not selector(::-webkit-scrollbar) {
      scrollbar-color: var(--action-primary-bg, #77a6ff) transparent;
      scrollbar-width: thin;
    }
  }

  & .v3-body .v3-body-inner::-webkit-scrollbar {
    width: 5px;
  }

  & .v3-body .v3-body-inner::-webkit-scrollbar-track {
    background: transparent;
  }

  & .v3-body .v3-body-inner::-webkit-scrollbar-button {
    display: none;
    width: 0;
    height: 0;
  }

  & .v3-body .v3-body-inner::-webkit-scrollbar-thumb,
  & .v3-body .v3-body-inner:hover::-webkit-scrollbar-thumb {
    display: block;
    border-radius: 10px;
    background: var(--action-primary-bg, #77a6ff);
  }

  & .v3-body .v3-body-inner .v3-group {
    display: flex;
    flex-direction: column;
    gap: 10px;
    content-visibility: auto;
    contain-intrinsic-block-size: auto 260px;
  }

  & .v3-body .v3-body-inner .v3-group h5 {
    margin: 0;
    padding: 0;
    background: var(--surface-overlay, #ffffff);
    color: var(--text-primary, #181818);
    font-family: Inter, sans-serif;
    font-size: 14px;
    font-weight: 600;
    line-height: 17px;
  }

  & .v3-body .v3-body-inner .v3-group .v3-emojis {
    width: 100%;
    font-size: 24px;
  }

  & .v3-body .v3-body-inner .v3-group .v3-emojis button {
    height: 36px;
    flex-basis: 12.5%;
    max-width: 12.5%;
    padding: 0;
    border-radius: 5px;
    font-size: 24px;
  }

  & .v3-body .v3-body-inner .v3-group .v3-emojis button::after {
    display: none;
  }

  & .v3-footer {
    width: 100%;
    height: 30px;
    min-height: 30px;
    flex: 0 0 30px;
    padding: 10px 0 0;
    border-top: 0.5px solid var(--border-table, #e7e7e7);
    color: var(--text-primary, #181818);
    font-size: 12px;
    line-height: 20px;
  }

  & .v3-footer .v3-foot-left > span.v3-text {
    max-width: 170px;
  }

  & .v3-footer .v3-tone .v3-text {
    font-size: 12px;
  }

  & .v3-footer .v3-tone .v3-icon {
    width: 15px;
    height: 15px;
  }

  & .v3-skin-tones {
    right: auto;
    left: 0;
    width: auto;
    height: 30px;
    justify-content: flex-start;
    padding: 10px 0 0;
    border-radius: 0;
    background: var(--surface-overlay, #ffffff);
  }

  & .v3-skin-tones .v3-skin-tone {
    width: 25px;
    height: 15px;
  }
}

:is([data-theme='dark'], .theme-dark)
  .emoji-picker
  .v3-header
  .v3-groups
  .v3-group {
  opacity: 0.45;
  filter: none;
}

:is([data-theme='dark'], .theme-dark)
  .emoji-picker
  .v3-header
  .v3-groups
  .v3-group
  img {
  filter: brightness(0) invert(1);
}

:is([data-theme='dark'], .theme-dark)
  .emoji-picker
  .v3-header
  .v3-groups
  .v3-group:hover {
  opacity: 0.7;
}

.mobile-item {
  display: none !important;
}

button.ghost-yui-kit.mobile-buttons {
  display: none;
}

:is(
    .editor-component > .toolbar > button.ghost-yui-kit:not(.right),
    .editor-component > .right-buttons > button.smile-button,
    .editor-component button.attach-file-button,
    .attach-modal__editor button.attach-file-button,
    .attach-modal__toolbar-left > button.ghost-yui-kit
  ):not(:disabled, .disabled-yui-kit, .disable-yui-kit) {
  color: var(--text-secondary);

  &:active,
  &.active {
    color: var(--text-brand);
  }
}

button.toolbar-button,
button.mobile-buttons {
  &.button-yui-kit.primary-yui-kit,
  &.button-yui-kit.ghost-yui-kit {
    padding: 7px 8px;
    width: 30px;
    &:not(.right) path {
      stroke-width: 1.5px;
    }
    &:disabled,
    &.disable-yui-kit {
      background-color: var(--text-disabled);
      color: var(--action-disabled-bg);
    }
  }
  &.ghost-yui-kit.button-yui-kit,
  &.ghost-yui-kit.button-yui-kit.disable-yui-kit {
    &:not(:disabled) {
      background-color: var(--action-secondary-bg);

      &:hover {
        background-color: var(--action-secondary-pressed-bg);
      }
    }
  }
}

.is-editor-empty::before {
  content: attr(data-placeholder);
  color: var(--text-secondary);
  font-size: 16px;
  pointer-events: none;
  float: left;
  height: 0;
}

.editor-component-slot {
  grid-column: span 3;
  padding: 16px 16px 0;
}

dialog.attach-modal-container.modal-yui-kit {
  border-radius: 25px;
  background-color: var(--surface-overlay);
}

.attach-modal-container:not(.attach-modal-container--image-editor) {
  max-height: calc(100dvh - 32px);
  overflow: hidden;

  & .modal-yui-kit__modal-content {
    min-height: 0;
    max-height: calc(100dvh - 32px);
    overflow: hidden;
  }

  & .attach-modal {
    min-height: 0;
    max-height: calc(100dvh - 32px);
    box-sizing: border-box;
    overflow: hidden;
  }
}

.attach-modal-container--image-editor {
  & .modal-yui-kit__modal-content {
    max-height: calc(100dvh - 32px);
  }
}

.attach-modal {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 8px;
}

.attach-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: 0 0 auto;
  gap: 12px;
}

.attach-modal__attachments__all {
  min-height: 0;
  max-height: min(800px, 60vh);
  flex: 1 1 auto;
  overflow-y: auto;
  width: calc(100% + 12px);
  padding-right: 8px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.attach-modal__attachments__all::-webkit-scrollbar {
  display: none;
}

.attach-modal__close.button-yui-kit.ghost-yui-kit {
  width: 22px;
  height: 22px;
  min-height: 22px;
  margin-left: auto;
  padding: 3px;
  color: var(--text-primary);
}

.attach-modal__media-preview {
  overflow: hidden;
  border-radius: 24px;
  background: linear-gradient(135deg, #6fd3ff 0%, #3db6c6 100%);
}

.attach-modal__media-preview img,
.attach-modal__media-preview video {
  display: block;
  width: 100%;
  max-height: 360px;
  object-fit: cover;
}

.attach-modal__dropzones {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.attach-modal__dropzones--single {
  grid-template-columns: 1fr;
}

.attach-modal__dropzone {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 110px;
  border: 2px dashed #8aa8ff;
  border-radius: 20px;
  background: #f4f8ff;
  color: var(--text-secondary);
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    background-color 0.2s ease;
}

.attach-modal__dropzone:hover {
  border-color: var(--text-brand);
  background: #edf3ff;
  transform: translateY(-1px);
}

.attach-modal__dropzone--media {
  background: #eefbff;
}

.attach-modal__media-grid {
  display: grid;
  border-radius: 15px;
  overflow: hidden;
}

.attach-modal__media-groups {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.attach-modal__media-grid.attach-modal__media-grid-2-item {
  grid-template-columns: repeat(2, 1fr);
}

.attach-modal__media-grid.attach-modal__media-grid-3-item {
  grid-template-columns: repeat(2, 1fr);
}

.attach-modal__media-grid.attach-modal__media-grid-3-item > :first-child {
  grid-column: span 2;
}

.attach-modal__media-grid.attach-modal__media-grid-4-item,
.attach-modal__media-grid.attach-modal__media-grid-4-item {
  grid-template-columns: repeat(2, 1fr);
}

.attach-modal__media-grid.attach-modal__media-grid-5-item {
  grid-template-columns: repeat(6, 1fr);
}

.attach-modal__media-grid.attach-modal__media-grid-5-item > :nth-child(-n + 2) {
  grid-column: span 3;
}

.attach-modal__media-grid.attach-modal__media-grid-5-item
  > :nth-last-child(-n + 3) {
  grid-column: span 2;
}

.attach-modal__media-grid.attach-modal__media-grid-6-item {
  grid-template-columns: repeat(3, 1fr);
}

.attach-modal__media-grid.attach-modal__media-grid-7-item {
  grid-template-columns: repeat(6, 1fr);
}

.attach-modal__media-grid.attach-modal__media-grid-7-item > :nth-child(-n + 4) {
  grid-column: span 3;
}

.attach-modal__media-grid.attach-modal__media-grid-7-item
  > :nth-last-child(-n + 3) {
  grid-column: span 2;
}

.attach-modal__media-grid.attach-modal__media-grid-8-item {
  grid-template-columns: repeat(6, 1fr);
}

.attach-modal__media-grid.attach-modal__media-grid-8-item > :nth-child(-n + 2) {
  grid-column: span 3;
}

.attach-modal__media-grid.attach-modal__media-grid-8-item > :nth-child(n + 3) {
  grid-column: span 2;
}

.attach-modal__media-grid.attach-modal__media-grid-9-item,
.attach-modal__media-grid.attach-modal__media-grid-10-item {
  grid-template-columns: repeat(3, 1fr);
}

.attach-modal__media-grid.attach-modal__media-grid-10-item > :first-child {
  grid-column: span 3;
}

.attach-modal__media-tile {
  position: relative;
  min-height: 150px;
  overflow: hidden;
  background: linear-gradient(135deg, #6fd3ff 0%, #3db6c6 100%);
}

.attach-modal__media-tile--editable {
  cursor: default;
}

.attach-modal__media-tile img,
.attach-modal__media-tile video {
  display: block;
  width: 100%;
  height: 100%;
  max-height: min(800px, 60vh);
  object-fit: cover;
}

.attach-modal__media-tile-edit.button-yui-kit.ghost-yui-kit,
.attach-modal__media-tile-remove.button-yui-kit.ghost-yui-kit {
  position: absolute;
  bottom: 8px;
  z-index: 1;
  width: 40px;
  height: 40px;
  min-height: 40px;
  padding: 0;
  border-radius: 8px;
  color: var(--text-white);
  background: #1c263599;
  justify-content: center;
}

.attach-modal__media-tile-edit.button-yui-kit.ghost-yui-kit {
  right: 58px;
}

.attach-modal__media-tile-remove.button-yui-kit.ghost-yui-kit {
  right: 8px;
}

.attach-modal__media-tile-edit.button-yui-kit.ghost-yui-kit:hover,
.attach-modal__media-tile-remove.button-yui-kit.ghost-yui-kit:hover {
  background: var(--background-color-80);
}

.attach-modal__attachments {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.attach-modal__attachment {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px 12px 14px;
  border-radius: 18px;
  background: var(--table-surface-pressed);
}

.attach-modal__attachment-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--surface-overlay);
  color: var(--text-brand);
}

.attach-modal__attachment-body {
  min-width: 0;
  flex: 1;
}

.attach-modal__attachment-name {
  display: flex;
  align-items: center;
  width: fit-content;
  max-width: 265px;
  min-width: 0;
  white-space: nowrap;
  font-size: 16px;
  font-weight: 400;
  color: var(--text-primary);
}

.attach-modal__attachment-name-base {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.attach-modal__attachment-name-ext {
  flex-shrink: 0;
}

.attach-modal__attachment-size {
  margin-top: 2px;
  font-size: 12px;
  color: var(--text-primary);
}

.attach-modal__attachment-remove.button-yui-kit.ghost-yui-kit {
  width: 24px;
  height: 24px;
  justify-content: end;
  padding: 0;
  color: var(--error-color);
  background: transparent;
}

.attach-modal__editor {
  position: relative;
  display: flex;
  min-height: 0;
  max-height: min(420px, 50dvh);
  flex: 0 0 auto;
  flex-direction: column;
  overflow: hidden;
  background: var(--surface-overlay);
  border: 0.5px solid var(--border-table);
  border-radius: 24px;

  & .editor-content {
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  & .editor-content::-webkit-scrollbar {
    display: none;
  }

  & .tiptap {
    min-height: 58px;
    padding: 18px 16px 12px;
  }

  .editor-component-slot {
    padding: 16px 16px 0;
  }
}

.attach-modal__toolbar {
  flex: 0 0 auto;
}

.attach-modal__editor--mentions-open {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}

.attach-hidden-input {
  display: none;
}

.editor-component .tiptap,
.attach-modal__editor .tiptap {
  & ul {
    margin: 1em 0;
    padding-left: 25px;
    list-style: disc outside;
  }

  & ol {
    margin: 1em 0;
    padding-left: 25px;
    list-style: decimal outside;
  }

  & li {
    display: list-item;
  }
}

@media screen and (width <= 480px) {
  .editor-component .tiptap,
  .attach-modal__editor .tiptap {
    -webkit-touch-callout: none;
  }

  button.ghost-yui-kit.small.mobile-buttons {
    display: grid;
    padding: 3px;
    background-color: transparent !important;

    & svg.icon-yui-kit {
      font-size: 24px;
    }

    & svg.icon-yui-kit.content-editor__save {
      & path {
        fill: var(--text-brand);
      }
    }
  }

  button.ghost-yui-kit.small.mobile-buttons.smile-button {
    & svg.icon-yui-kit {
      & path {
        stroke-width: 1.33px !important;
      }
    }
  }

  .editor-component {
    display: grid;
    grid-template-columns: minmax(27px, min-content) 1fr auto;
    align-items: end;
    padding: 10px;
    gap: 8px;
    min-height: 17px;
    border-radius: 30px;

    & .tiptap {
      padding: 5px;
    }
  }
  .toolbar {
    display: none;
  }
  .right-buttons {
    display: flex;
    gap: 8px;
    align-items: center;
    & button.button-yui-kit.ghost-yui-kit.right {
      color: var(--text-brand);
    }
  }
  .mobile-item {
    display: inline-block !important;
  }

  .editor-component-slot {
    padding: 0;
  }
}

.camera-selection-sheet {
  display: flex;
  align-items: flex-end;
  justify-content: stretch;
  position: fixed;
  inset: 0;
  z-index: 1000;
  padding: 0;
  background: rgb(24 24 24 / 40%);
  box-sizing: border-box;
}

.camera-selection {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  height: 170px;
  padding: 30px 15px;
  background: var(--surface-overlay);
  border-radius: 15px 15px 0 0;
  overflow: hidden;
}

.camera-selection-options {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 10px;
}

.camera-selection-item.button-yui-kit {
  flex: 1 1 0;
  width: 100%;
  justify-content: center;
  min-height: 0;
  padding: 0 16px;
  font-size: 20px;
  font-weight: 400;
  line-height: 24px;
  letter-spacing: 0;
  transition:
    transform 0.18s ease,
    opacity 0.18s ease,
    background-color 0.18s ease;
}

.camera-selection-sheet-enter-active,
.camera-selection-sheet-leave-active {
  transition:
    background-color 0.2s ease,
    opacity 0.2s ease;
}

.camera-selection-sheet-enter-active .camera-selection,
.camera-selection-sheet-leave-active .camera-selection {
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.camera-selection-sheet-enter-from,
.camera-selection-sheet-leave-to {
  opacity: 0;
  background: rgb(24 24 24 / 0%);
}

.camera-selection-sheet-enter-from .camera-selection,
.camera-selection-sheet-leave-to .camera-selection {
  transform: translate3d(0, 100%, 0);
}

.camera-selection-sheet-enter-to,
.camera-selection-sheet-leave-from {
  opacity: 1;
  background: rgb(24 24 24 / 40%);
}

.camera-selection-sheet-enter-to .camera-selection,
.camera-selection-sheet-leave-from .camera-selection {
  transform: translate3d(0, 0, 0);
}

.attach-file-popover .popover-yui-kit__content {
  transform: none !important;
  transition: opacity 0.2s ease;
}
</style>
