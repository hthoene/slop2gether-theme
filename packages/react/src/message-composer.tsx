'use client';

import { useId, useLayoutEffect, useRef } from 'react';
import { AttachmentPreview, type AttachmentPreviewProps } from './attachment-preview.js';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { useMessageMentions } from './message-mentions.js';
import { Textarea } from './textarea.js';
import { useLocale, useTexts } from './language.js';

export const messageComposerTexts = {
  mentionsLabel: 'People in this conversation',
  attachLabel: 'Attach files',
  sendLabel: 'Send message',
  replyingLabel: (sender: string) => `Replying to ${sender}`,
  removeQuoteLabel: 'Remove quote',
  removeLabel: (file: File) => `Remove ${file.name}`,
};

export type MessageQuote = {
  id: string;
  sender: string;
  text: string;
};

export type MessageDraft = {
  quote?: MessageQuote;
  text: string;
  files: readonly File[];
};

export type MessageComposerProps = Omit<ControlProps<'div'>, 'children' | 'onChange'> &
  Pick<AttachmentPreviewProps, 'previewLabel' | 'closeLabel'> & {
    draft: MessageDraft;
    onChange: (draft: MessageDraft) => void;
    onSend: (draft: MessageDraft) => void;
    label: string;
    placeholder?: string;
    mentions?: readonly string[];
    mentionsLabel?: string;
    disabled?: boolean;
    /** Set to false for conversations that take only text. */
    attachments?: boolean;
    accept?: string;
    locale?: string;
    attachLabel?: string;
    sendLabel?: string;
    replyingLabel?: (sender: string) => string;
    removeQuoteLabel?: string;
    removeLabel?: (file: File, index: number) => string;
  };

function grow(input: HTMLTextAreaElement) {
  if (CSS.supports('field-sizing', 'content')) return;
  const scroll = input.scrollTop;
  input.style.height = 'auto';
  input.style.height = input.scrollHeight + input.offsetHeight - input.clientHeight + 'px';
  input.scrollTop = scroll;
}

function useComposerField(text: string) {
  const field = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const input = field.current!;
    const viewport = window.visualViewport;
    const row = input.parentElement!;
    function fit() {
      if (viewport) row.style.setProperty('--_s2g-visible-height', viewport.height + 'px');
      grow(input);
      if (input.matches(':focus')) row.scrollIntoView({ block: 'nearest' });
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(row);
    observer.observe(row.parentElement!);
    viewport?.addEventListener('resize', fit);
    return () => {
      observer.disconnect();
      viewport?.removeEventListener('resize', fit);
    };
  }, []);

  useLayoutEffect(() => {
    grow(field.current!);
  }, [text]);
  return field;
}

export function MessageComposer({
  draft,
  onChange,
  onSend,
  label,
  placeholder,
  mentions,
  mentionsLabel,
  disabled,
  attachments = true,
  accept,
  locale: ownLocale,
  previewLabel,
  closeLabel,
  attachLabel,
  sendLabel,
  replyingLabel,
  removeQuoteLabel,
  removeLabel,
  className,
  ...props
}: MessageComposerProps) {
  const locale = useLocale(ownLocale);
  const texts = useTexts('MessageComposer', messageComposerTexts, {
    mentionsLabel,
    attachLabel,
    sendLabel,
    replyingLabel,
    removeQuoteLabel,
    removeLabel,
  });
  const field = useComposerField(draft.text);
  const suggestions = useMessageMentions(
    field,
    disabled ? undefined : mentions,
    texts.mentionsLabel,
    draft.text,
    (text) => onChange({ ...draft, text }),
  );
  const quoteId = useId();
  const picker = useRef<HTMLInputElement>(null);
  const attach = useRef<HTMLButtonElement>(null);
  const ready = !disabled && Boolean(draft.text.trim() || draft.files.length);

  function send() {
    if (!ready) return;
    field.current?.focus();
    onSend(draft);
  }

  return (
    <div {...props} className={classes('s2g-message-composer', className)}>
      {draft.quote && (
        <div className="s2g-message-reply">
          <div id={quoteId} role="status">
            <strong>{texts.replyingLabel(draft.quote.sender)}</strong>
            <div dir="auto">{draft.quote.text}</div>
          </div>
          <IconButton
            label={texts.removeQuoteLabel}
            disabled={disabled}
            onClick={() => {
              field.current?.focus();
              onChange({ ...draft, quote: undefined });
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </IconButton>
        </div>
      )}
      <ul role="list" aria-live="polite">
        {draft.files.map((file, index) => (
          <li key={index}>
            <AttachmentPreview
              file={file}
              locale={locale}
              disabled={disabled}
              previewLabel={previewLabel}
              closeLabel={closeLabel}
            />
            <IconButton
              label={texts.removeLabel(file, index)}
              disabled={disabled}
              onClick={(event) => {
                const row = event.currentTarget.parentElement!;
                const previous =
                  row.previousElementSibling?.querySelector<HTMLButtonElement>(':scope > button');
                const target = row.nextElementSibling
                  ? event.currentTarget
                  : (previous ?? attach.current);
                target?.focus();
                onChange({ ...draft, files: draft.files.filter((_, i) => i !== index) });
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </IconButton>
          </li>
        ))}
      </ul>
      <div className="s2g-message-row" data-text-only={!attachments || undefined}>
        {attachments && (
          <>
            <input
              ref={picker}
              type="file"
              hidden
              multiple
              accept={accept}
              disabled={disabled}
              onChange={({ currentTarget }) => {
                const files = Array.from(currentTarget.files ?? []);
                currentTarget.value = '';
                if (!disabled && files.length)
                  onChange({ ...draft, files: [...draft.files, ...files] });
              }}
            />
            <IconButton
              ref={attach}
              label={texts.attachLabel}
              disabled={disabled}
              onClick={() => picker.current?.click()}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  transform="rotate(45 12 12)"
                  d="M17.9 5.5V17a5.4 5.4 0 0 1-10.8 0V5.5a3.6 3.6 0 0 1 7.2 0V17a1.8 1.8 0 0 1-3.6 0V8.5"
                />
              </svg>
            </IconButton>
          </>
        )}
        <Textarea
          ref={field}
          rows={1}
          autoGrow
          aria-label={label}
          aria-describedby={draft.quote ? quoteId : undefined}
          placeholder={placeholder}
          disabled={disabled}
          value={draft.text}
          {...suggestions.attributes}
          onKeyDown={(event) => {
            if (suggestions.handleKey(event)) return;
            if (
              event.key === 'Enter' &&
              (event.ctrlKey || event.metaKey) &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              if (!event.repeat) send();
            }
          }}
        />
        {suggestions.list}
        <IconButton
          label={texts.sendLabel}
          variant="primary"
          disabled={!ready}
          aria-keyshortcuts="Control+Enter Meta+Enter"
          onClick={send}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 21V3m-8 8 8-8 8 8" />
          </svg>
        </IconButton>
      </div>
    </div>
  );
}
