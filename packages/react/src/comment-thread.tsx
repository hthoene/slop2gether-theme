'use client';

import { forwardRef, useLayoutEffect, useRef, useState } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Textarea } from './textarea.js';
import { useTexts } from './language.js';

export const commentThreadTexts = {
  start: 'Add comment',
  resume: 'Continue draft',
  hide: 'Hide',
  comment: 'Comment',
  reply: 'Reply',
  resolve: 'Resolve',
  resolved: 'Resolved',
  reopen: 'Reopen',
};

export type ThreadComment = {
  id: string;
  author: string;
  text: string;
};

export type CommentThreadProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  comments: readonly ThreadComment[];
  draft: string;
  defaultWriting?: boolean;
  resolved: boolean;
  onDraftChange: (draft: string) => void;
  onPost: (text: string) => void;
  onResolvedChange: (resolved: boolean) => void;
  labels?: Partial<typeof commentThreadTexts>;
};

export const CommentThread = forwardRef<HTMLDivElement, CommentThreadProps>(function CommentThread(
  {
    label,
    comments,
    draft,
    defaultWriting = false,
    resolved,
    onDraftChange,
    onPost,
    onResolvedChange,
    labels,
    className,
    ...props
  },
  ref,
) {
  const copy = useTexts('CommentThread', commentThreadTexts, labels);
  const [writing, setWriting] = useState(defaultWriting);
  const start = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const started = comments.length > 0;
  const closed = started && resolved;
  const action = started ? copy.reply : copy.comment;
  const text = draft.trim();

  useLayoutEffect(() => {
    if (writing && !started) field.current?.focus();
    if (field.current?.matches(':focus')) {
      field.current.parentElement?.scrollIntoView({ block: 'nearest' });
    }
  }, [writing, started, comments.length]);

  function post() {
    if (!text || closed) return;
    field.current?.focus();
    onPost(text);
  }

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-comment-thread', className)}
      role="group"
      aria-label={label}
    >
      <ol aria-live="polite" role="list">
        {comments.map(({ id, author, text }) => (
          <li key={id}>
            <bdi>{author}</bdi>
            <span dir="auto">{text}</span>
          </li>
        ))}
      </ol>
      {!started && !writing ? (
        <Button ref={start} onClick={() => setWriting(true)}>
          {draft ? copy.resume : copy.start}
        </Button>
      ) : (
        <div className="s2g-comment-actions">
          {closed ? (
            <span role="status">{copy.resolved}</span>
          ) : (
            <Textarea
              ref={field}
              rows={1}
              autoGrow
              dir="auto"
              aria-label={action}
              placeholder={action}
              value={draft}
              onChange={(event) => onDraftChange(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  (event.ctrlKey || event.metaKey) &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  if (!event.repeat) post();
                }
              }}
            />
          )}
          <div>
            {started ? (
              <Button onClick={() => onResolvedChange(!resolved)}>
                {closed ? copy.reopen : copy.resolve}
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setWriting(false);
                  requestAnimationFrame(() => start.current?.focus());
                }}
              >
                {copy.hide}
              </Button>
            )}
            {!closed && (
              <Button
                variant="primary"
                disabled={!text}
                onClick={post}
                aria-keyshortcuts="Control+Enter Meta+Enter"
              >
                {action}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
});
