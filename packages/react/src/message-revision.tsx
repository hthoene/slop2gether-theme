'use client';

import { forwardRef, useId, useLayoutEffect, useRef, useState } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { useTexts } from './language.js';
import { Textarea } from './textarea.js';

export const messageRevisionTexts = {
  edit: 'Edit message',
  field: 'Your message',
  hint: 'The conversation continues from here. The course so far stays available as a version.',
  send: 'Send from here',
  cancel: 'Cancel',
  previous: 'Previous version',
  next: 'Next version',
  version: (version: number, count: number) => `Version ${version} of ${count}`,
};

export type MessageRevisionProps = Omit<ControlProps<'div'>, 'children'> & {
  text: string;
  /** Start a new version of the conversation at this message. */
  onRevise?: (text: string) => void;
  /** One-based position among the versions of this message. */
  version?: number;
  versionCount?: number;
  onVersionChange?: (version: number) => void;
  labels?: Partial<typeof messageRevisionTexts>;
};

type Texts = typeof messageRevisionTexts;

function Editor({
  text,
  onRevise,
  onClose,
  texts,
}: {
  text: string;
  onRevise: (text: string) => void;
  onClose: () => void;
  texts: Texts;
}) {
  const [draft, setDraft] = useState(text);
  const field = useRef<HTMLTextAreaElement>(null);
  const hint = useId();
  useLayoutEffect(() => {
    field.current!.focus();
    field.current!.setSelectionRange(text.length, text.length);
  }, [text]);
  const ready = Boolean(draft.trim()) && draft.trim() !== text.trim();
  function send() {
    if (!ready) return;
    onRevise(draft.trim());
    onClose();
  }
  return (
    <div className="s2g-revision-editor">
      <Textarea
        ref={field}
        rows={2}
        autoGrow
        aria-label={texts.field}
        aria-describedby={hint}
        value={draft}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.repeat) return;
          if (event.key === 'Escape') onClose();
          else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) send();
          else return;
          event.preventDefault();
          event.stopPropagation();
        }}
      />
      <small id={hint}>{texts.hint}</small>
      <div>
        <Button variant="primary" disabled={!ready} onClick={send}>
          {texts.send}
        </Button>
        <Button onClick={onClose}>{texts.cancel}</Button>
      </div>
    </div>
  );
}

function Versions({
  version,
  count,
  onChange,
  texts,
}: {
  version: number;
  count: number;
  onChange: (version: number) => void;
  texts: Texts;
}) {
  function step(direction: -1 | 1) {
    const label = direction < 0 ? texts.previous : texts.next;
    const target = version + direction;
    return (
      <IconButton
        label={label}
        title={label}
        aria-disabled={target < 1 || target > count}
        onClick={() => target >= 1 && target <= count && onChange(target)}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={direction < 0 ? 'm10 3-5 5 5 5' : 'm6 3 5 5-5 5'} />
        </svg>
      </IconButton>
    );
  }
  return (
    <div className="s2g-revision-versions">
      {step(-1)}
      <span role="status">{texts.version(version, count)}</span>
      {step(1)}
    </div>
  );
}

export const MessageRevision = forwardRef<HTMLDivElement, MessageRevisionProps>(
  function MessageRevision(
    { text, onRevise, version = 1, versionCount = 1, onVersionChange, labels, className, ...props },
    ref,
  ) {
    const texts = useTexts('MessageRevision', messageRevisionTexts, labels);
    const [editing, setEditing] = useState(false);
    const edit = useRef<HTMLButtonElement>(null);
    const wasEditing = useRef(false);
    useLayoutEffect(() => {
      if (wasEditing.current && !editing) edit.current?.focus();
      wasEditing.current = editing;
    }, [editing]);

    return (
      <div {...props} ref={ref} className={classes('s2g-message-revision', className)}>
        {editing && onRevise ? (
          <Editor text={text} onRevise={onRevise} onClose={() => setEditing(false)} texts={texts} />
        ) : (
          <>
            <div className="s2g-revision-text" dir="auto">
              {text}
            </div>
            <div className="s2g-revision-tools">
              {versionCount > 1 && onVersionChange && (
                <Versions
                  version={version}
                  count={versionCount}
                  onChange={onVersionChange}
                  texts={texts}
                />
              )}
              {onRevise && (
                <IconButton
                  ref={edit}
                  label={texts.edit}
                  title={texts.edit}
                  onClick={() => setEditing(true)}
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  >
                    <path d="m3 13 .7-3L11 2.7l2.3 2.3L6 12.3zM9.5 4.2l2.3 2.3" />
                  </svg>
                </IconButton>
              )}
            </div>
          </>
        )}
      </div>
    );
  },
);
