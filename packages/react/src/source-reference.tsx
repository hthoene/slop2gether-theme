'use client';

import { forwardRef, useEffect, useId, useRef, type ReactNode } from 'react';
import { connectPopover } from '@slop2gether/theme/components/popover.mjs';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export type AnswerSource = {
  id: string;
  /** Name of the document, for example its title. */
  title: string;
  /** Where in the document the passage is. */
  place?: string;
  /** The passage itself, word for word. */
  quote?: string;
  /** Address of the passage. Use `onOpen` instead to show it inside the project. */
  href?: string;
};

export const sourceReferenceTexts = {
  label: (number: number, title: string) => `Source ${number}: ${title}`,
  open: 'Open the source',
  missing: 'No source',
  missingHint: 'The assistant gave no source for this. Check it before you rely on it.',
};

export type SourceReferenceProps = Omit<ControlProps<'span'>, 'children'> & {
  /** The exact statement that the source supports. */
  children: ReactNode;
  /** Leave out for a statement without a source. */
  source?: AnswerSource;
  number?: number;
  onOpen?: (source: AnswerSource) => void;
  openLabel?: string;
  labels?: Partial<typeof sourceReferenceTexts>;
};

function Passage({
  source,
  onOpen,
  openLabel,
}: Pick<SourceReferenceProps, 'onOpen'> & { source: AnswerSource; openLabel: string }) {
  return (
    <>
      <span className="s2g-source-title">
        <strong>{source.title}</strong>
        {source.place && <span>{source.place}</span>}
      </span>
      {source.quote && (
        <q dir="auto" className="s2g-source-quote">
          {source.quote}
        </q>
      )}
      {source.href && (
        <a className="s2g-text-link" href={source.href}>
          {openLabel}
        </a>
      )}
      {!source.href && onOpen && (
        <Button
          onClick={(event) => {
            event.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover();
            onOpen(source);
          }}
        >
          {openLabel}
        </Button>
      )}
    </>
  );
}

export const SourceReference = forwardRef<HTMLSpanElement, SourceReferenceProps>(
  function SourceReference(
    { children, source, number = 1, onOpen, openLabel, labels, className, ...props },
    ref,
  ) {
    const texts = useTexts('SourceReference', sourceReferenceTexts, labels);
    const id = useId();
    const trigger = useRef<HTMLButtonElement>(null);
    const panel = useRef<HTMLSpanElement>(null);
    useEffect(() => connectPopover(trigger.current!, panel.current!), []);
    const label = source ? texts.label(number, source.title) : texts.missing;

    return (
      <span
        {...props}
        ref={ref}
        className={classes('s2g-source-reference', className)}
        data-missing={!source || undefined}
      >
        <span className="s2g-source-statement">{children}</span>
        {'\u2060'}
        <button
          ref={trigger}
          type="button"
          popoverTarget={id}
          aria-label={source ? label : undefined}
        >
          {source ? number : texts.missing}
        </button>
        <span
          ref={panel}
          id={id}
          popover="auto"
          role="group"
          aria-label={label}
          className="s2g-popover s2g-source-passage"
        >
          {source ? (
            <Passage source={source} onOpen={onOpen} openLabel={openLabel ?? texts.open} />
          ) : (
            texts.missingHint
          )}
        </span>
      </span>
    );
  },
);
