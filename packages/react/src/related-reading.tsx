import { forwardRef, type ReactElement } from 'react';
import { classes } from './control.js';
import { Section, type SectionProps } from './section.js';

export type RelatedReadingItem = {
  href: string;
  title: string;
  summary?: string;
  image?: ReactElement;
};

export type RelatedReadingProps = Omit<SectionProps, 'children'> & {
  items: readonly RelatedReadingItem[];
};

export const RelatedReading = forwardRef<HTMLElement, RelatedReadingProps>(function RelatedReading(
  { items, className, ...props },
  ref,
) {
  if (!items.length) return null;

  return (
    <Section {...props} ref={ref} className={classes('s2g-related-reading', className)}>
      <ul role="list">
        {items.map(({ href, title, summary, image }) => (
          <li key={href}>
            <a href={href}>
              <span>
                <strong>{title}</strong>
                {summary}
              </span>
              {image}
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
});
