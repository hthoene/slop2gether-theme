'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import {
  MessageReactions,
  type MessageReaction,
  type ReactionOption,
} from './message-reactions.js';
import type { MessageQuote } from './message-composer.js';
import { useTexts } from './language.js';

export const messageHistoryTexts = {
  quoteLabel: ({ sender, text }: MessageQuote) => `Show original message from ${sender}: ${text}`,
  replyLabel: ({ sender }: HistoryMessage) => `Reply to ${sender}`,
  unreadLabel: (count: number) => `${count} unread`,
  firstUnreadLabel: 'Jump to first unread message',
  latestLabel: 'Latest',
};

export type HistoryMessage = {
  reactions?: readonly MessageReaction[];
  quote?: MessageQuote;
  id: string;
  sender: string;
  time?: ReactNode;
  content: ReactNode;
  outgoing?: boolean;
  /** Show the content across the full width without a bubble. */
  plain?: boolean;
};

export type MessageHistoryProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  messages: readonly HistoryMessage[];
  /** Set to off when a separate status announces new content, as for text that is still arriving. */
  live?: 'polite' | 'off';
  /** Show each new outgoing message at the end, even while reading further up. */
  followSent?: boolean;
  initialFirstUnreadId?: string;
  highlightedId?: string;
  unreadLabel?: (count: number) => string;
  firstUnreadLabel?: string;
  latestLabel?: string;
  reactions?: {
    options: readonly ReactionOption[];
    label: (message: HistoryMessage) => string;
    onChange: (id: string, value: MessageReaction[]) => void;
  };
  onReply?: (id: string) => void;
  replyLabel?: (message: HistoryMessage) => string;
  onQuoteClick?: (id: string) => void;
  quoteLabel?: (quote: MessageQuote) => string;
};

type Anchor = { row: HTMLElement; offset: number };

function readingPosition(log: HTMLElement): Anchor | null {
  if (log.scrollHeight - log.clientHeight - log.scrollTop <= 1) return null;
  const rows = log.firstElementChild!.children;
  let start = 0;
  let end = rows.length - 1;
  while (start < end) {
    const mid = Math.floor((start + end) / 2);
    const row = rows[mid] as HTMLElement;
    if (row.offsetTop + row.offsetHeight <= log.scrollTop) start = mid + 1;
    else end = mid;
  }
  const row = rows[start] as HTMLElement;
  return { row, offset: row.offsetTop - log.scrollTop };
}

function jumpToMessage(log: HTMLElement, index?: number) {
  const rows = log.firstElementChild!.children;
  const row = rows[index ?? rows.length - 1] as HTMLElement;
  row.focus({ preventScroll: true });
  log.scrollTop = index === undefined ? log.scrollHeight : row.offsetTop;
}

function useReadingPosition(firstUnread: number, clearUnread: () => void, highlightedId?: string) {
  const viewport = useRef<HTMLDivElement>(null);
  const limit = useRef(0);
  const anchor = useRef<Anchor | null>(null);
  const [following, setFollowing] = useState(firstUnread < 0);

  function track() {
    const log = viewport.current!;
    // A resize can clamp scrollTop and dispatch scroll before ResizeObserver restores the row.
    if (!log.clientHeight || limit.current !== log.scrollHeight - log.clientHeight) return;
    anchor.current = readingPosition(log);
    setFollowing(!anchor.current);
    if (!anchor.current) clearUnread();
  }

  useLayoutEffect(() => {
    const log = viewport.current!;
    if (firstUnread >= 0) {
      anchor.current = {
        row: log.firstElementChild!.children[firstUnread] as HTMLElement,
        offset: 0,
      };
    }
    const observer = new ResizeObserver(restore);
    observer.observe(log);
    observer.observe(log.firstElementChild!);
    return () => observer.disconnect();
  }, []);

  function restore() {
    const log = viewport.current!;
    limit.current = log.scrollHeight - log.clientHeight;
    if (!log.clientHeight) return;
    const saved = anchor.current;
    if (!saved) log.scrollTop = log.scrollHeight;
    else if (log.contains(saved.row)) log.scrollTop = saved.row.offsetTop - saved.offset;
    track();
  }

  useLayoutEffect(() => {
    if (highlightedId === undefined) return;
    const log = viewport.current!;
    const row = log.querySelector<HTMLElement>(':scope > ol > li[aria-current="true"]');
    if (!row) return;
    const previous = anchor.current;
    const offset = Math.max(0, (log.clientHeight - row.offsetHeight) / 2);
    anchor.current = { row, offset };
    row.focus({ preventScroll: true });
    return () => {
      anchor.current = previous;
    };
  }, [highlightedId]);

  useLayoutEffect(restore);
  function jump(index?: number) {
    jumpToMessage(viewport.current!, index);
    track();
  }
  function follow() {
    anchor.current = null;
    restore();
  }
  return { viewport, following, jump, track, follow };
}

function useUnread(
  messages: readonly HistoryMessage[],
  initial?: string,
  highlightedId?: string,
  followSent?: boolean,
) {
  const [unread, setUnread] = useState(initial);
  const first = messages.findIndex((message) => message.id === unread);
  const position = useReadingPosition(first, () => setUnread(undefined), highlightedId);
  const lastId = messages.at(-1)?.id;
  const previous = useRef(lastId);

  useLayoutEffect(() => {
    if (!position.following && lastId !== previous.current) {
      const after = messages.findIndex((message) => message.id === previous.current);
      const added = after < 0 ? [] : messages.slice(after + 1);
      if (followSent && added.some((item) => item.outgoing)) position.follow();
      else if (added.length && first < 0) setUnread(added.find((item) => !item.outgoing)?.id);
    }
    previous.current = lastId;
  }, [messages, first, lastId, position.following, followSent]);

  const count = first < 0 ? 0 : messages.slice(first).filter((item) => !item.outgoing).length;
  return { ...position, first, count };
}

function MessageBody({
  item,
  onQuoteClick,
  quoteLabel,
}: Pick<MessageHistoryProps, 'onQuoteClick' | 'quoteLabel'> & { item: HistoryMessage }) {
  const texts = useTexts('MessageHistory', messageHistoryTexts, { quoteLabel });
  const { quote, content } = item;
  const preview = quote && (
    <>
      <strong>
        <bdi>{quote.sender}</bdi>
      </strong>
      <span dir="auto">{quote.text}</span>
    </>
  );
  return (
    <div className="s2g-message-body" dir={quote ? undefined : 'auto'}>
      {quote &&
        (onQuoteClick ? (
          <button
            type="button"
            className="s2g-message-quote"
            aria-label={texts.quoteLabel(quote)}
            onClick={() => onQuoteClick(quote.id)}
          >
            {preview}
          </button>
        ) : (
          <div className="s2g-message-quote">{preview}</div>
        ))}
      {quote ? <div dir="auto">{content}</div> : content}
    </div>
  );
}

function Message({
  item,
  divider,
  highlighted,
  reactions,
  onReply,
  replyLabel,
  ...quoteProps
}: Pick<
  MessageHistoryProps,
  'reactions' | 'onReply' | 'replyLabel' | 'onQuoteClick' | 'quoteLabel'
> & {
  item: HistoryMessage;
  divider?: string;
  highlighted: boolean;
}) {
  const texts = useTexts('MessageHistory', messageHistoryTexts, { replyLabel });
  const body = <MessageBody item={item} {...quoteProps} />;
  const label = onReply ? texts.replyLabel(item) : '';
  return (
    <li
      tabIndex={-1}
      data-outgoing={item.outgoing}
      data-plain={item.plain}
      aria-current={highlighted || undefined}
    >
      {divider && <div className="s2g-message-divider">{divider}</div>}
      <div className="s2g-message-meta">
        <bdi>{item.sender}</bdi>
        {item.time}
      </div>
      {onReply || reactions ? (
        <div className="s2g-message-line">
          {body}
          {onReply && (
            <IconButton label={label} title={label} onClick={() => onReply(item.id)}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 5 3 12l7 7M3 12h10q8 0 8 8" />
              </svg>
            </IconButton>
          )}
          {reactions && (
            <MessageReactions
              label={reactions.label(item)}
              options={reactions.options}
              value={item.reactions ?? []}
              onChange={(value) => reactions.onChange(item.id, value)}
            />
          )}
        </div>
      ) : (
        body
      )}
    </li>
  );
}

function Latest({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button onClick={onClick}>
      {label}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 3v18m-8-8 8 8 8-8" />
      </svg>
    </Button>
  );
}

export function MessageHistory({
  label,
  messages,
  live,
  followSent,
  initialFirstUnreadId,
  highlightedId,
  unreadLabel,
  firstUnreadLabel,
  latestLabel,
  reactions,
  onReply,
  replyLabel,
  onQuoteClick,
  quoteLabel,
  className,
  ...props
}: MessageHistoryProps) {
  const texts = useTexts('MessageHistory', messageHistoryTexts, {
    unreadLabel,
    firstUnreadLabel,
    latestLabel,
  });
  const { viewport, following, jump, track, first, count } = useUnread(
    messages,
    initialFirstUnreadId,
    highlightedId,
    followSent,
  );
  function showQuote(id: string) {
    if (id === highlightedId) {
      const index = messages.findIndex((message) => message.id === id);
      if (index >= 0) jump(index);
    }
    onQuoteClick?.(id);
  }

  return (
    <div {...props} className={classes('s2g-message-history', className)}>
      <div
        ref={viewport}
        role="log"
        aria-label={label}
        aria-live={live}
        tabIndex={0}
        onScroll={track}
      >
        <ol role="list">
          {messages.map((item, index) => (
            <Message
              key={item.id}
              item={item}
              reactions={reactions}
              onReply={onReply}
              replyLabel={replyLabel}
              onQuoteClick={onQuoteClick && showQuote}
              quoteLabel={quoteLabel}
              highlighted={item.id === highlightedId}
              divider={index === first ? texts.unreadLabel(count) : undefined}
            />
          ))}
        </ol>
      </div>
      {!following && (
        <div className="s2g-message-jumps">
          {count > 0 && (
            <Button
              onClick={() => jump(first)}
              aria-label={`${texts.unreadLabel(count)}, ${texts.firstUnreadLabel}`}
            >
              {texts.unreadLabel(count)}
            </Button>
          )}
          <Latest label={texts.latestLabel} onClick={() => jump()} />
        </div>
      )}
    </div>
  );
}
