'use client';

import {
  forwardRef,
  memo,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { classes, type ControlProps } from './control.js';

export type ThumbnailGridItem = {
  id: string;
  /** Spoken name with every state that the preview only shows, such as a rating. */
  label: string;
  preview: ReactNode;
  caption?: ReactNode;
  muted?: boolean;
};

export type ThumbnailGridGroup = {
  id: string;
  label: string;
  items: readonly ThumbnailGridItem[];
  actions?: ReactNode;
  /** Keeps the name for assistive technology without a visible heading. */
  hideLabel?: boolean;
};

export type ThumbnailGridProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  'aria-label': string;
  groups: readonly ThumbnailGridGroup[];
  selectedIds: readonly string[];
  currentId?: string;
  onSelectionChange: (ids: string[], currentId: string) => void;
  onOpen?: (id: string) => void;
  orientation?: 'horizontal' | 'vertical';
  /** Places short groups side by side where they fit. */
  wrapGroups?: boolean;
};

const Thumbnail = memo(function Thumbnail({
  item,
  selected,
  current,
}: {
  item: ThumbnailGridItem;
  selected: boolean;
  current: boolean;
}) {
  return (
    <div
      role="option"
      data-id={item.id}
      data-muted={item.muted || undefined}
      aria-label={item.label}
      aria-selected={selected}
      aria-current={current || undefined}
      tabIndex={current ? 0 : -1}
    >
      <span className="s2g-thumbnail-preview">{item.preview}</span>
      {item.caption != null && <span className="s2g-thumbnail-caption">{item.caption}</span>}
      <span className="s2g-thumbnail-check" aria-hidden="true">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m3.5 8.5 3 3 6-7" />
        </svg>
      </span>
    </div>
  );
});

function options(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>('[role="option"]')];
}

function reveal(root: HTMLElement, option: HTMLElement) {
  // Scroll only this element. A page or editor around it keeps its own position.
  const frame = root.getBoundingClientRect();
  const item = option.getBoundingClientRect();
  const heading = option.closest('section')?.querySelector('header')?.offsetHeight ?? 0;
  const horizontal = root.dataset.orientation === 'horizontal';
  root.scrollTop +=
    Math.min(0, item.top - frame.top - (horizontal ? 0 : heading)) +
    Math.max(0, item.bottom - frame.bottom);
  root.scrollLeft += Math.min(0, item.left - frame.left) + Math.max(0, item.right - frame.right);
}

function verticalTarget(all: HTMLElement[], from: HTMLElement, direction: number) {
  const origin = from.getBoundingClientRect();
  const middle = origin.left + origin.width / 2;
  let best: HTMLElement | undefined;
  let score = Infinity;
  for (const option of all) {
    const rect = option.getBoundingClientRect();
    const rows = (rect.top - origin.top) * direction;
    if (rows < origin.height / 2) continue;
    // The nearest row wins, then the closest column within it.
    const distance = rows * 1000 + Math.abs(rect.left + rect.width / 2 - middle);
    if (distance < score) [best, score] = [option, distance];
  }
  return best;
}

function keyTarget(event: KeyboardEvent<HTMLElement>, root: HTMLElement, from: HTMLElement) {
  const all = options(root);
  const index = all.indexOf(from);
  const forward = root.matches(':dir(rtl)') ? -1 : 1;
  const vertical = root.dataset.orientation !== 'horizontal';
  switch (event.key) {
    case 'ArrowRight':
      return all[index + forward];
    case 'ArrowLeft':
      return all[index - forward];
    case 'ArrowDown':
      return vertical ? verticalTarget(all, from, 1) : undefined;
    case 'ArrowUp':
      return vertical ? verticalTarget(all, from, -1) : undefined;
    case 'Home':
      return all[0];
    case 'End':
      return all.at(-1);
  }
}

const moves = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'];

type SelectionProps = Pick<ThumbnailGridProps, 'selectedIds' | 'onSelectionChange' | 'onOpen'> & {
  ids: string[];
  currentId: string;
};

function useSelection({ ids, selectedIds, currentId, onSelectionChange, onOpen }: SelectionProps) {
  const anchor = useRef(currentId);
  const pointer = useRef('mouse');

  function only(id: string) {
    anchor.current = id;
    onSelectionChange([id], id);
  }

  function toggle(id: string) {
    anchor.current = id;
    const next = selectedIds.includes(id)
      ? selectedIds.filter((key) => key !== id)
      : [...selectedIds, id];
    onSelectionChange(next, id);
  }

  function extend(id: string, add: boolean) {
    const from = ids.includes(anchor.current) ? anchor.current : currentId;
    const [start, end] = [ids.indexOf(from), ids.indexOf(id)].sort((a, b) => a - b);
    const range = ids.slice(start, end + 1);
    onSelectionChange(add ? [...new Set([...selectedIds, ...range])] : range, id);
  }

  function onClick(event: MouseEvent<HTMLElement>) {
    const target = event.target as Element;
    const id = target.closest<HTMLElement>('[role="option"]')?.dataset.id;
    if (!id || event.defaultPrevented) return;
    if (event.shiftKey) extend(id, event.ctrlKey || event.metaKey);
    else if (event.ctrlKey || event.metaKey || target.closest('.s2g-thumbnail-check')) toggle(id);
    else if (pointer.current === 'touch' && onOpen) onOpen(id);
    else only(id);
  }

  function onDoubleClick(event: MouseEvent<HTMLElement>) {
    const target = event.target as Element;
    const id = target.closest<HTMLElement>('[role="option"]')?.dataset.id;
    if (!id || pointer.current === 'touch' || target.closest('.s2g-thumbnail-check')) return;
    if (!event.shiftKey && !event.ctrlKey && !event.metaKey) onOpen?.(id);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const option = event.target as HTMLElement;
    const id = option.dataset.id;
    if (event.defaultPrevented || event.altKey || !id || option.role !== 'option') return;
    const command = event.ctrlKey || event.metaKey;
    if (moves.includes(event.key)) {
      event.preventDefault();
      const next = keyTarget(event, event.currentTarget, option)?.dataset.id;
      if (!next) return;
      if (event.shiftKey) extend(next, command);
      else if (command) onSelectionChange([...selectedIds], next);
      else only(next);
    } else if (event.key === ' ') {
      event.preventDefault();
      if (event.shiftKey) extend(id, true);
      else toggle(id);
    } else if (event.key === 'Enter' && onOpen) {
      event.preventDefault();
      onOpen(id);
    } else if (command && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      onSelectionChange(ids, id);
    } else if (event.key === 'Escape' && selectedIds.length > 1) {
      event.preventDefault();
      only(id);
    }
  }

  return {
    onPointerDown: (event: { pointerType: string }) => {
      pointer.current = event.pointerType;
    },
    onClick,
    onDoubleClick,
    onKeyDown,
  };
}

export const ThumbnailGrid = forwardRef<HTMLDivElement, ThumbnailGridProps>(function ThumbnailGrid(
  {
    groups,
    selectedIds,
    currentId,
    onSelectionChange,
    onOpen,
    orientation = 'vertical',
    wrapGroups,
    className,
    ...props
  },
  ref,
) {
  const heading = useId();
  const root = useRef<HTMLDivElement>(null);
  const focused = useRef(false);
  const ids = groups.flatMap((group) => group.items.map((item) => item.id));
  const current = currentId !== undefined && ids.includes(currentId) ? currentId : (ids[0] ?? '');
  const selected = new Set(selectedIds);
  const { onPointerDown, onClick, onDoubleClick, onKeyDown } = useSelection({
    ids,
    selectedIds,
    currentId: current,
    onSelectionChange,
    onOpen,
  });
  useImperativeHandle(ref, () => root.current!);

  useLayoutEffect(() => {
    const node = root.current!;
    const option = options(node).find((item) => item.dataset.id === current);
    if (!option) return;
    reveal(node, option);
    // Follow the current item, also after the focused one was filtered out.
    if (focused.current && document.activeElement !== option) {
      option.focus({ preventScroll: true });
    }
  }, [current, orientation]);

  return (
    <div
      {...props}
      ref={root}
      role="group"
      className={classes('s2g-thumbnail-grid', className)}
      data-orientation={orientation}
      data-wrap-groups={wrapGroups || undefined}
      onPointerDown={(event) => {
        props.onPointerDown?.(event);
        onPointerDown(event);
      }}
      onClick={(event) => {
        props.onClick?.(event);
        onClick(event);
      }}
      onDoubleClick={(event) => {
        props.onDoubleClick?.(event);
        onDoubleClick(event);
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        onKeyDown(event);
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        focused.current = (event.target as Element).role === 'option';
      }}
      onBlur={(event) => {
        props.onBlur?.(event);
        focused.current = false;
      }}
    >
      {groups.map((group) => (
        <section key={group.id} style={{ '--_count': group.items.length } as CSSProperties}>
          {!group.hideLabel && (
            <header>
              <h3 id={heading + group.id}>{group.label}</h3>
              {group.actions}
            </header>
          )}
          <div
            role="listbox"
            aria-multiselectable="true"
            aria-orientation={orientation}
            aria-label={group.hideLabel ? group.label : undefined}
            aria-labelledby={group.hideLabel ? undefined : heading + group.id}
          >
            {group.items.map((item) => (
              <Thumbnail
                key={item.id}
                item={item}
                selected={selected.has(item.id)}
                current={item.id === current}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
});
