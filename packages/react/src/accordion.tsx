import { forwardRef, useId } from 'react';
import { classes, type ControlProps } from './control.js';
import { Disclosure, type DisclosureProps } from './disclosure.js';

export type AccordionItem = Omit<DisclosureProps, 'name'> & { id: string };

export type AccordionProps = Omit<ControlProps<'div'>, 'children' | 'role'> & {
  label: string;
  items: readonly AccordionItem[];
  multiple?: boolean;
};

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  { label, items, multiple = false, className, ...props },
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
      {items.map(({ id, ...section }) => (
        <Disclosure {...section} key={id} name={multiple ? undefined : group} />
      ))}
    </div>
  );
});
