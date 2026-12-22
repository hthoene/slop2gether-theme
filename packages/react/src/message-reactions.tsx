'use client';

import { useRef } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Popover } from './popover.js';

export type ReactionOption = { emoji: string; label: string };
export type MessageReaction = ReactionOption & { count: number; selected?: boolean };

export type MessageReactionsProps = Omit<ControlProps<'div'>, 'children' | 'onChange'> & {
  label: string;
  options: readonly ReactionOption[];
  value: readonly MessageReaction[];
  onChange: (value: MessageReaction[]) => void;
};

function toggle(value: readonly MessageReaction[], option: ReactionOption) {
  const current = value.find((item) => item.emoji === option.emoji);
  if (!current) return [...value, { ...option, selected: true, count: 1 }];
  if (current.selected && current.count === 1) return value.filter((item) => item !== current);
  return value.map((item) =>
    item === current
      ? { ...item, selected: !item.selected, count: item.count + (item.selected ? -1 : 1) }
      : item,
  );
}

export function MessageReactions({
  label,
  options,
  value,
  onChange,
  className,
  onKeyDown,
  ...props
}: MessageReactionsProps) {
  const panel = useRef<HTMLDivElement>(null);

  function choose(option: ReactionOption) {
    const next = toggle(value, option);
    panel.current?.hidePopover();
    const trigger = panel.current?.previousElementSibling;
    if (next.length < value.length && trigger instanceof HTMLButtonElement) {
      trigger.focus({ preventScroll: true });
    }
    onChange(next);
  }

  return (
    <div
      {...props}
      role="group"
      aria-label={label}
      className={classes('s2g-message-reactions', className)}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && panel.current?.matches(':popover-open')) {
          event.stopPropagation();
        }
        onKeyDown?.(event);
      }}
    >
      <Popover
        ref={panel}
        triggerProps={{ 'aria-label': label, title: label }}
        label={
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M21 12a9 9 0 1 1-9-9M8 14q4 5 8 0M9 10h.01M15 10h.01M19 2v6m-3-3h6" />
          </svg>
        }
      >
        {options.map((option) => (
          <Button
            key={option.emoji}
            aria-label={option.label}
            title={option.label}
            aria-pressed={value.some((item) => item.emoji === option.emoji && item.selected)}
            onClick={() => choose(option)}
          >
            {option.emoji}
          </Button>
        ))}
      </Popover>
      {value.length > 0 && (
        <div className="s2g-reaction-counts">
          {value.map((item) => (
            <Button
              key={item.emoji}
              aria-label={item.label + ', ' + item.count}
              title={item.label}
              aria-pressed={!!item.selected}
              onClick={() => choose(item)}
            >
              <span>{item.emoji}</span>
              {item.count}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
