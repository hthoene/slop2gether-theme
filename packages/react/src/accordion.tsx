import { forwardRef, useId, useLayoutEffect, useRef, useState } from 'react';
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

function ExpansionControls({
  expandAllLabel = 'Expand all',
  collapseAllLabel = 'Collapse all',
}: ExpansionOptions) {
  const actions = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState<'all' | 'some' | 'none'>('some');

  useLayoutEffect(() => {
    const group = actions.current!.parentElement!;
    function sync() {
      const open = group.querySelector(':scope > details[open]');
      const closed = group.querySelector(':scope > details:not([open])');
      setExpanded(open ? (closed ? 'some' : 'all') : 'none');
    }
    sync();
    group.addEventListener('toggle', sync, true);
    return () => group.removeEventListener('toggle', sync, true);
  });

  function changeAll(open: boolean) {
    if (expanded === (open ? 'all' : 'none')) return;
    const bar = actions.current!;
    const sections = bar.parentElement!.querySelectorAll<HTMLDetailsElement>(':scope > details');
    for (const section of sections) section.open = open;
    setExpanded(open ? 'all' : 'none');
  }

  return (
    <div className="s2g-accordion-actions" ref={actions}>
      <Button aria-disabled={expanded === 'all'} onClick={() => changeAll(true)}>
        {expandAllLabel}
      </Button>
      <Button aria-disabled={expanded === 'none'} onClick={() => changeAll(false)}>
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
