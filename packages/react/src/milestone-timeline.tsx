import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { Figure, type FigureProps } from './figure.js';
import type { SectionProps } from './section.js';

export type MilestoneTimelineItem = Pick<FigureProps, 'caption' | 'credit'> & {
  id: string;
  dateTime: string;
  date?: string;
  title: ReactNode;
  description: ReactNode;
  image?: ReactElement;
};

export type MilestoneTimelineProps = Omit<ControlProps<'ol'>, 'children'> & {
  items: readonly MilestoneTimelineItem[];
  headingAs?: SectionProps['headingAs'];
};

export const MilestoneTimeline = forwardRef<HTMLOListElement, MilestoneTimelineProps>(
  function MilestoneTimeline({ items, headingAs: Heading = 'h3', className, ...props }, ref) {
    if (!items.length) return null;
    return (
      <ol role="list" {...props} ref={ref} className={classes('s2g-milestone-timeline', className)}>
        {items.map(({ id, dateTime, date, title, description, image, caption, credit }) => (
          <li key={id}>
            <time dateTime={dateTime}>{date ?? dateTime}</time>
            <div>
              <Heading>{title}</Heading>
              <p>{description}</p>
            </div>
            {image && (
              <Figure caption={caption} credit={credit}>
                {image}
              </Figure>
            )}
          </li>
        ))}
      </ol>
    );
  },
);
