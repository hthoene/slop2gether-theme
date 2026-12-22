'use client';

import {
  forwardRef,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Disclosure, type DisclosureProps } from './disclosure.js';
import { useTexts } from './language.js';

export const accordionTexts = {
  expandAllLabel: 'Expand all',
  collapseAllLabel: 'Collapse all',
};

export type AccordionItem = Omit<DisclosureProps, 'name'> & { id: string };

type ExpansionOptions = {
  expansionControls?: boolean;
  expandAllLabel?: string;
  collapseAllLabel?: string;
};

export type AccordionProps = ExpansionOptions &
  Omit<ControlProps<'div'>, 'children' | 'role'> & {
    label: string;
    items: readonly AccordionItem[];
    multiple?: boolean;
  };

const availableSections = ':scope > details:not([hidden], [inert])';
const editableSections = `${availableSections}:not([aria-disabled="true"])`;
const openSections = `${editableSections}[open]`;
const closedSections = `${editableSections}:not([open])`;

function navigateHeadings(event: KeyboardEvent<HTMLDivElement>) {
  if (event.defaultPrevented || event.nativeEvent.isComposing) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const { key, currentTarget, target } = event;
  if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return;

  const headings = Array.from(
    currentTarget.querySelectorAll<HTMLElement>(`${availableSections} > summary`),
  );
  const index = headings.findIndex((heading) => heading === target);
  if (index < 0) return;

  event.preventDefault();
  const step = key === 'ArrowDown' ? 1 : -1;
  if (key === 'Home') headings[0].focus();
  else if (key === 'End') headings.at(-1)?.focus();
  else headings[(index + step + headings.length) % headings.length].focus();
}

function directSections(group: HTMLDivElement) {
  return Array.from(group.querySelectorAll<HTMLDetailsElement>(':scope > details'));
}

function useSectionFocus(
  root: React.RefObject<HTMLDivElement | null>,
  { onFocusCapture, onBlurCapture }: ControlProps<'div'>,
) {
  const focused = useRef<{ section: HTMLDetailsElement; order: HTMLDetailsElement[] } | null>(null);

  useLayoutEffect(() => {
    const group = root.current;
    const previous = focused.current;
    if (!group || !previous) {
      focused.current = null;
      return;
    }
    const { section } = previous;
    const sections = directSections(group);
    if (section.parentElement === group && !section.matches('[hidden], [inert]')) {
      previous.order = sections;
      return;
    }

    focused.current = null;
    const { activeElement, body } = group.ownerDocument;
    if (activeElement !== body && !section.contains(activeElement)) return;

    // If the section was removed, start after the nearest surviving predecessor.
    const { order } = previous;
    let index = order.indexOf(section);
    while (index >= 0 && order[index].parentElement !== group) index--;
    const start = index < 0 ? 0 : sections.indexOf(order[index]) + 1;
    const candidates = [...sections.slice(start), ...sections.slice(0, start).reverse()];
    for (const candidate of candidates) {
      if (candidate.matches('[hidden], [inert]')) continue;
      const heading = candidate.querySelector<HTMLElement>(':scope > summary')!;
      heading.focus();
      if (group.ownerDocument.activeElement !== activeElement) return;
    }
  });

  return {
    onFocusCapture(event: React.FocusEvent<HTMLDivElement>) {
      const order = directSections(event.currentTarget);
      const section = order.find((item) => item.contains(event.target));
      focused.current = section ? { section, order } : null;
      onFocusCapture?.(event);
    },
    onBlurCapture(event: React.FocusEvent<HTMLDivElement>) {
      focused.current = null;
      onBlurCapture?.(event);
    },
  };
}

function ExpansionControls({ expandAllLabel, collapseAllLabel }: ExpansionOptions) {
  const texts = useTexts('Accordion', accordionTexts, { expandAllLabel, collapseAllLabel });
  const actions = useRef<HTMLDivElement>(null);
  const [canExpand, setCanExpand] = useState(false);
  const [canCollapse, setCanCollapse] = useState(false);

  useLayoutEffect(() => {
    const group = actions.current!.parentElement!;
    function sync() {
      setCanExpand(!!group.querySelector(closedSections));
      setCanCollapse(!!group.querySelector(openSections));
    }
    sync();
    const observer = new MutationObserver(sync);
    for (const section of group.querySelectorAll(':scope > details')) {
      observer.observe(section, { attributeFilter: ['open', 'hidden', 'inert', 'aria-disabled'] });
    }
    return () => observer.disconnect();
  });

  function changeAll(open: boolean) {
    const group = actions.current!.parentElement!;
    const selector = open ? closedSections : openSections;
    for (const section of group.querySelectorAll<HTMLDetailsElement>(selector)) {
      section.open = open;
    }
  }

  return (
    <div className="s2g-accordion-actions" ref={actions}>
      <Button aria-disabled={!canExpand} onClick={() => changeAll(true)}>
        {texts.expandAllLabel}
      </Button>
      <Button aria-disabled={!canCollapse} onClick={() => changeAll(false)}>
        {texts.collapseAllLabel}
      </Button>
    </div>
  );
}

function isLocked(section: Pick<DisclosureProps, 'aria-disabled'>) {
  return section['aria-disabled'] === true || section['aria-disabled'] === 'true';
}

function useLockedSection(
  ref: React.ForwardedRef<HTMLDivElement>,
  multiple: boolean,
  empty: boolean,
) {
  const root = useRef<HTMLDivElement>(null);
  const [blocked, setBlocked] = useState(false);
  useImperativeHandle(ref, () => root.current!, [empty]);

  useLayoutEffect(() => {
    const group = root.current;
    if (!group || multiple) {
      setBlocked(false);
      return;
    }

    // Locked sections stay outside native name grouping so a mode change cannot close them.
    const lockedOpen = !!group.querySelector(':scope > details:not([name])[open]');
    if (lockedOpen) {
      for (const section of group.querySelectorAll<HTMLDetailsElement>(
        ':scope > details[name][open]',
      )) {
        section.open = false;
      }
    }
    setBlocked(lockedOpen);
  });

  return { root, blocked };
}

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    label,
    items,
    multiple = false,
    expansionControls,
    expandAllLabel,
    collapseAllLabel,
    className,
    ...props
  },
  ref,
) {
  const group = useId();
  const { root, blocked } = useLockedSection(ref, multiple, !items.length);
  const focusHandlers = useSectionFocus(root, props);
  if (!items.length) return null;

  return (
    <div
      {...props}
      {...focusHandlers}
      ref={root}
      className={classes('s2g-accordion', className)}
      role="group"
      aria-label={label}
      onKeyDown={(event) => {
        props.onKeyDown?.(event);
        navigateHeadings(event);
      }}
    >
      {multiple && expansionControls && items.length > 1 && (
        <ExpansionControls expandAllLabel={expandAllLabel} collapseAllLabel={collapseAllLabel} />
      )}
      {items.map(({ id, ...section }) => {
        const locked = isLocked(props) || isLocked(section);
        return (
          <Disclosure
            {...section}
            key={id}
            name={multiple || locked ? undefined : group}
            aria-disabled={blocked || locked || section['aria-disabled']}
          />
        );
      })}
    </div>
  );
});
