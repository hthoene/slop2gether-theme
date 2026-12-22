'use client';

import { forwardRef, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type AlphabeticalGroup = {
  id: string;
  label: string;
  children: ReactNode;
};

export type AlphabeticalIndexProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  indexLabel: string;
  groups: readonly AlphabeticalGroup[];
  heading?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
};

function useCurrentGroup(groups: readonly AlphabeticalGroup[]) {
  const list = useRef<HTMLDivElement>(null);
  const index = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(groups[0]?.id);

  useEffect(() => {
    const viewport = list.current!;
    const toolbar = index.current!;
    const sections = Array.from(viewport.children);
    function sync() {
      const top = viewport.getBoundingClientRect().top;
      let position = sections.length - 1;
      while (position > 0 && sections[position].getBoundingClientRect().top > top + 1) position--;
      const button = toolbar.children[position];
      if (!button) return;
      setCurrent(groups[position].id);
      if (toolbar.matches(':focus-within')) return;
      const bounds = toolbar.getBoundingClientRect();
      const target = button.getBoundingClientRect();
      if (target.top < bounds.top) toolbar.scrollTop += target.top - bounds.top;
      else if (target.bottom > bounds.bottom) toolbar.scrollTop += target.bottom - bounds.bottom;
    }

    const observer = new ResizeObserver(sync);
    observer.observe(viewport);
    sections.forEach((section) => observer.observe(section));
    viewport.addEventListener('scroll', sync);
    sync();
    return () => {
      observer.disconnect();
      viewport.removeEventListener('scroll', sync);
    };
  }, [groups]);

  return { list, index, current };
}

function handleIndexKey(
  event: KeyboardEvent<HTMLButtonElement>,
  position: number,
  groups: readonly AlphabeticalGroup[],
  jump: (position: number) => void,
) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
  if (event.key.length !== 1 || event.key === ' ') return moveFocus(event, position);
  const match = groups.findIndex(({ label }) => label.toUpperCase() === event.key.toUpperCase());
  if (match < 0) return;
  event.preventDefault();
  jump(match);
}

function moveFocus(event: KeyboardEvent<HTMLButtonElement>, position: number) {
  const toolbar = event.currentTarget.parentElement!;
  const step = getComputedStyle(toolbar).direction === 'rtl' ? -1 : 1;
  const targets: Record<string, number> = {
    ArrowLeft: position - step,
    ArrowRight: position + step,
    ArrowUp: position - 2,
    ArrowDown: position + 2,
    Home: 0,
    End: toolbar.children.length - 1,
  };
  if (!Object.hasOwn(targets, event.key)) return;
  event.preventDefault();
  const target = toolbar.children[targets[event.key]];
  if (target instanceof HTMLButtonElement) target.focus();
}

export const AlphabeticalIndex = forwardRef<HTMLDivElement, AlphabeticalIndexProps>(
  function AlphabeticalIndex(
    { groups, label, indexLabel, heading: Heading = 'h3', className, ...props },
    ref,
  ) {
    const { list, index, current } = useCurrentGroup(groups);
    const [focused, setFocused] = useState<string>();

    const tabStop =
      groups.find(({ id }) => id === focused) ??
      groups.find(({ id }) => id === current) ??
      groups[0];

    function jump(position: number) {
      const viewport = list.current!;
      const section = viewport.children[position];
      viewport.scrollTop +=
        section.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
      const heading = section.firstElementChild;
      if (heading instanceof HTMLElement) heading.focus({ preventScroll: true });
    }

    return (
      <div {...props} className={classes('s2g-alphabetical-index', className)} ref={ref}>
        <div role="toolbar" aria-label={indexLabel} ref={index}>
          {groups.map(({ id, label }, position) => (
            <button
              type="button"
              key={id}
              tabIndex={tabStop.id === id ? 0 : -1}
              aria-current={current === id ? 'location' : undefined}
              onFocus={() => setFocused(id)}
              onBlur={() => setFocused(undefined)}
              onClick={() => jump(position)}
              onKeyDown={(event) => handleIndexKey(event, position, groups, jump)}
            >
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div role="region" aria-label={label} tabIndex={0} ref={list}>
          {groups.map(({ id, label, children }) => (
            <div key={id}>
              <Heading tabIndex={-1}>{label}</Heading>
              {children}
            </div>
          ))}
        </div>
      </div>
    );
  },
);
