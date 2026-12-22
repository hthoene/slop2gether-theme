import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { TextLink } from './text-link.js';

export type StoryTeaserLink = {
  href: string;
  title: string;
  /** Visible time in the reader's language, such as the time of a live entry. */
  timeLabel?: string;
  dateTime?: string;
};

export type StoryTeaserProps = Omit<ControlProps<'article'>, 'children' | 'title'> & {
  title: string;
  href: string;
  /** How much weight the story carries among its neighbors. */
  rank?: 'lead' | 'major' | 'standard' | 'brief';
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  summary?: ReactNode;
  meta?: ReactNode;
  /** An image, picture or drawing. The headline link already names the destination. */
  media?: ReactElement;
  /** Direct ways into the story, or its latest live entries. */
  related?: readonly StoryTeaserLink[];
};

export const StoryTeaser = forwardRef<HTMLElement, StoryTeaserProps>(function StoryTeaser(
  {
    title,
    href,
    rank = 'standard',
    headingAs: Heading = 'h2',
    summary,
    meta,
    media,
    related = [],
    className,
    ...props
  },
  ref,
) {
  return (
    <article
      {...props}
      ref={ref}
      className={classes('s2g-story-teaser', className)}
      data-rank={rank}
    >
      {media && (
        <a href={href} tabIndex={-1} aria-hidden="true">
          {media}
        </a>
      )}
      <div>
        <Heading>
          <a href={href}>{title}</a>
        </Heading>
        {summary != null && <p>{summary}</p>}
        {meta != null && <p className="s2g-story-teaser-meta">{meta}</p>}
        {related.length > 0 && (
          <ul role="list">
            {related.map((link) => (
              <li key={link.href}>
                {link.timeLabel && <time dateTime={link.dateTime}>{link.timeLabel}</time>}
                <TextLink href={link.href}>{link.title}</TextLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
});
