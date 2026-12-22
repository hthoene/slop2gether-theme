import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type ReactNode,
} from 'react';
import { connectFootnotes } from '@slop2gether/theme/components/footnotes.mjs';
import { classes, type ControlProps } from './control.js';

export type Footnote = { id: string; content: ReactNode };

const defaultLabels = {
  reference: (number: number) => `Note ${number}`,
  back: (number: number) => `Back to reference ${number}`,
  notes: 'Go to notes',
};

export type FootnotesProps = ControlProps<'section'> & {
  notes: readonly Footnote[];
  heading?: ReactNode;
  headingAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  labels?: Partial<typeof defaultLabels>;
  children: ReactNode;
};

const FootnoteContext = createContext<{
  notes: readonly Footnote[];
  label: (number: number) => string;
} | null>(null);

export const Footnotes = forwardRef<HTMLElement, FootnotesProps>(function Footnotes(
  { notes, heading = 'Notes', headingAs: Heading = 'h2', labels, children, className, ...props },
  ref,
) {
  const headingId = useId();
  const section = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => section.current!, []);
  useEffect(() => connectFootnotes(section.current!), []);
  const text = { ...defaultLabels, ...labels };

  return (
    <FootnoteContext.Provider value={{ notes, label: text.reference }}>
      {children}
      <section
        aria-labelledby={headingId}
        data-link-label={text.notes}
        {...props}
        ref={section}
        hidden={!notes.length || props.hidden}
        className={classes('s2g-footnotes', className)}
      >
        <Heading id={headingId}>{heading}</Heading>
        <ol>
          {notes.map(({ id, content }, index) => (
            <li key={id} id={id}>
              <div data-footnote-text="">{content}</div>{' '}
              <a data-footnote-back="" href={`#${id}-ref`} aria-label={text.back(index + 1)}>
                {'↩\uFE0E'}
              </a>
            </li>
          ))}
        </ol>
      </section>
    </FootnoteContext.Provider>
  );
});

export type FootnoteReferenceProps = Omit<ControlProps<'sup'>, 'children'> & { note: string };

export const FootnoteReference = forwardRef<HTMLElement, FootnoteReferenceProps>(
  function FootnoteReference({ note, className, ...props }, ref) {
    const context = useContext(FootnoteContext);
    const number = (context?.notes.findIndex(({ id }) => id === note) ?? -1) + 1;
    if (!context || !number) {
      throw new Error(`FootnoteReference needs the note "${note}" in an enclosing Footnotes.`);
    }
    return (
      <sup {...props} ref={ref} className={classes('s2g-footnote-reference', className)}>
        <a id={`${note}-ref`} href={`#${note}`} aria-label={context.label(number)}>
          {number}
        </a>
      </sup>
    );
  },
);
