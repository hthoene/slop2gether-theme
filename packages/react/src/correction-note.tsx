'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';
import { TextLink } from './text-link.js';

export const correctionNoteTexts = {
  correction: 'Correction',
  clarification: 'Clarification',
  update: 'Update',
};

export type CorrectionNoteProps = Omit<ControlProps<'aside'>, 'children'> & {
  /** A wrong fact, an unclear passage or something that changed after publication. */
  kind?: 'correction' | 'clarification' | 'update';
  label?: string;
  dateTime: string;
  dateLabel: string;
  /** What the text said before and what is right. */
  children: ReactNode;
  /** Leads to the changed passage, or from a list of corrections to the article. */
  link?: { href: string; title: string };
};

export const CorrectionNote = forwardRef<HTMLElement, CorrectionNoteProps>(function CorrectionNote(
  { kind = 'correction', label, dateTime, dateLabel, children, link, className, ...props },
  ref,
) {
  const texts = useTexts('CorrectionNote', correctionNoteTexts);
  return (
    <aside {...props} ref={ref} className={classes('s2g-correction-note', className)}>
      <p>
        <strong>{label ?? texts[kind]}</strong> <time dateTime={dateTime}>{dateLabel}</time>
      </p>
      <p>
        {children}
        {link && (
          <>
            {' '}
            <TextLink href={link.href}>{link.title}</TextLink>
          </>
        )}
      </p>
    </aside>
  );
});
