'use client';

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type RefObject,
} from 'react';
import { trackPopup } from './field-popup.js';

type Cursor = { text: string; offset: number; index: number; closed?: boolean };

function findMention(text: string, offset: number) {
  const match = /(?:^|[\s([{])@([\p{L}\p{M}\p{N}_'’-]*)$/u.exec(text.slice(0, offset));
  if (!match) return;
  const rest = /^[\p{L}\p{M}\p{N}_'’-]*/u.exec(text.slice(offset))![0];
  return {
    query: match[1].toLocaleLowerCase(),
    start: offset - match[1].length - 1,
    end: offset + rest.length,
  };
}

type Field = RefObject<HTMLTextAreaElement | null>;

type MentionListProps = {
  field: Field;
  id: string;
  label: string;
  matches: string[];
  active: number;
  choose: (name: string) => void;
};

function MentionList({ field, id, label, matches, active, choose }: MentionListProps) {
  const popup = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const row = field.current!.parentElement!;
    return trackPopup(row, popup.current!, row.parentElement!);
  }, [field]);

  useLayoutEffect(() => {
    popup.current!.children[active].scrollIntoView({ block: 'nearest' });
  }, [active, matches[active]]);

  return (
    <div
      ref={popup}
      className="s2g-message-mentions"
      popover="manual"
      role="listbox"
      tabIndex={-1}
      id={id}
      aria-label={label}
      onMouseDown={(event) => event.preventDefault()}
    >
      {matches.map((name, index) => (
        <div
          key={name}
          role="option"
          id={id + '-' + index}
          aria-selected={index === active}
          onClick={() => choose(name)}
        >
          <bdi>@{name}</bdi>
        </div>
      ))}
    </div>
  );
}

function useCursor(field: Field, enabled: boolean) {
  const [cursor, setCursor] = useState<Cursor>();

  useLayoutEffect(() => {
    if (!enabled) return;
    const input = field.current!;
    function sync() {
      if (input.matches(':focus')) update(input);
    }
    input.addEventListener('selectionchange', sync);
    return () => input.removeEventListener('selectionchange', sync);
  }, [field, enabled]);

  function update(input: HTMLTextAreaElement) {
    const { value, selectionStart: offset, selectionEnd } = input;
    if (offset !== selectionEnd) return setCursor(undefined);
    setCursor((previous) =>
      previous?.text === value && previous.offset === offset
        ? previous
        : { text: value, offset, index: 0 },
    );
  }

  return { cursor, setCursor, update };
}

export function useMessageMentions(
  field: Field,
  names: readonly string[] | undefined,
  label: string,
  text: string,
  change: (text: string) => void,
) {
  const id = useId();
  const { cursor, setCursor, update } = useCursor(field, !!names);
  const token =
    names && cursor && !cursor.closed && cursor.text === text
      ? findMention(text, cursor.offset)
      : undefined;
  const matches =
    token && names ? names.filter((name) => name.toLocaleLowerCase().includes(token.query)) : [];
  const open = matches.length > 0;
  const active = cursor && cursor.index < matches.length ? cursor.index : 0;

  function choose(name: string) {
    const input = field.current!;
    if (!token || input.value !== text) return;
    const space = token.end === text.length ? ' ' : '';
    input.setRangeText('@' + name + space, token.start, token.end, 'end');
    setCursor({ text: input.value, offset: input.selectionEnd, index: 0, closed: true });
    change(input.value);
  }

  function handleKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      !open ||
      !cursor ||
      event.nativeEvent.isComposing ||
      (event.shiftKey && event.key !== 'Escape')
    )
      return false;
    const { key } = event;
    if (key === 'Escape') {
      setCursor({ ...cursor, closed: true });
    } else if (key === 'Enter') {
      if (!event.repeat) choose(matches[active]);
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      const step = key === 'ArrowDown' ? 1 : -1;
      setCursor({ ...cursor, index: (active + step + matches.length) % matches.length });
    } else return false;
    event.preventDefault();
    event.stopPropagation();
    return true;
  }

  return {
    handleKey,
    attributes: {
      'aria-autocomplete': names ? ('list' as const) : undefined,
      'aria-controls': open ? id : undefined,
      'aria-activedescendant': open ? id + '-' + active : undefined,
      onChange: ({ currentTarget }: ChangeEvent<HTMLTextAreaElement>) => {
        if (names) update(currentTarget);
        change(currentTarget.value);
      },
      onSelect: names ? () => update(field.current!) : undefined,
      onBlur: () => setCursor(undefined),
    },
    list: open && (
      <MentionList
        field={field}
        id={id}
        label={label}
        matches={matches}
        active={active}
        choose={choose}
      />
    ),
  };
}
