import { forwardRef, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Disclosure, type DisclosureProps } from './disclosure.js';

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
const openSections = `${availableSections}[open]`;
const closedSections = `${availableSections}:not([open])`;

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

function ExpansionControls({
  expandAllLabel = 'Expand all',
  collapseAllLabel = 'Collapse all',
}: ExpansionOptions) {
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
      observer.observe(section, { attributeFilter: ['open', 'hidden', 'inert'] });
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
        {expandAllLabel}
      </Button>
      <Button aria-disabled={!canCollapse} onClick={() => changeAll(false)}>
        {collapseAllLabel}
      </Button>
    </div>
  );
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
  if (!items.length) return null;

  return (
    <div
      {...props}
      ref={ref}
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
      {items.map(({ id, ...section }) => (
        <Disclosure {...section} key={id} name={multiple ? undefined : group} />
      ))}
    </div>
  );
});
