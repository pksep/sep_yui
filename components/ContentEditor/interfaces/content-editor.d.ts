import { IStickerPickerItem } from '../sticker-picker';
import { IPopoverOption } from '../../Popover/interface/interface';

export interface IContentEditorSendPayload {
    content?: string;
    files?: FileList;
    mediaFiles?: FileList;
}
export interface IContentEditorEmit {
    (e: 'unmount-sticker', stickerId: string): void;
    (e: 'unmount-send', params: IContentEditorSendPayload): void;
    (e: 'unmount-attach-file', files: FileList, onlyMedia: boolean): void;
    (e: 'mention-change', search: string | null): void;
    (e: 'slash-change', search: string | null): void;
}
export interface IContentEditorSlots {
    action?: () => unknown;
    'mobile-right-action'?: () => unknown;
    'mobile-trailing-action'?: () => unknown;
    'desktop-left-action'?: () => unknown;
    'desktop-right-action'?: () => unknown;
}
export interface IContentEditorProps {
    stickers?: readonly IStickerPickerItem[];
    /** Разделяет несохранённые вложения разных черновиков в одном экземпляре редактора. */
    attachmentDraftKey?: string;
    /** Keeps the full toolbar in narrow embedded surfaces. Default: responsive. */
    layout?: 'auto' | 'desktop';
    /** Hides attachment dialogs while an embedding surface is collapsed. Keeps files. */
    suspended?: boolean;
    /** Direct mode emits selected files without the attachment preview dialog. Default: preview. */
    attachmentMode?: 'preview' | 'direct';
    activeAttachFile?: boolean;
    attachmentActions?: readonly IPopoverOption[];
    activeSelectUser?: boolean;
    activeSend?: boolean;
    disableSendOnEnter?: boolean;
    readClipboardText?: () => Promise<string> | string;
    isMentionModalOpen?: boolean;
    activeSelectSlash?: boolean;
    mentionItems?: unknown[];
    slashItems?: unknown[];
    mentionConfig?: {
        getKey?: (item: unknown, index: number) => string | number;
        getLabel?: (item: unknown) => string;
        getSubtitle?: (item: unknown) => string;
        getAvatarUrl?: (item: unknown) => string;
        getAvatarDefaultImage?: (item: unknown) => string;
        getAvatarInitials?: (item: unknown) => string;
        getIsOnline?: (item: unknown) => boolean;
        getInsertLabel?: (item: unknown) => string;
        getInsertAttrs?: (item: unknown) => Record<string, string>;
    };
    slashConfig?: {
        getKey?: (item: unknown, index: number) => string | number;
        getLabel?: (item: unknown) => string;
        getSubtitle?: (item: unknown) => string;
        getAvatarUrl?: (item: unknown) => string;
        getAvatarDefaultImage?: (item: unknown) => string;
        getAvatarInitials?: (item: unknown) => string;
        getIsOnline?: (item: unknown) => boolean;
        getInsertLabel?: (item: unknown) => string;
    };
    mentionItemKey?: (item: unknown, index: number) => string | number;
    mentionItemLabel?: (item: unknown) => string;
    mentionItemSubtitle?: (item: unknown) => string;
    mentionItemAvatarUrl?: (item: unknown) => string;
    mentionItemAvatarDefaultImage?: (item: unknown) => string;
    mentionItemAvatarInitials?: (item: unknown) => string;
    mentionItemIsOnline?: (item: unknown) => boolean;
    mentionInsertLabel?: (item: unknown) => string;
    mentionInsertAttrs?: (item: unknown) => Record<string, string>;
    slashItemKey?: (item: unknown, index: number) => string | number;
    slashItemLabel?: (item: unknown) => string;
    slashItemSubtitle?: (item: unknown) => string;
    slashItemAvatarUrl?: (item: unknown) => string;
    slashItemAvatarDefaultImage?: (item: unknown) => string;
    slashItemAvatarInitials?: (item: unknown) => string;
    slashItemIsOnline?: (item: unknown) => boolean;
    slashInsertLabel?: (item: unknown) => string;
}
