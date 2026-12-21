import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { Typography } from './typography.js';

export type ArticleHeaderProps = Omit<ControlProps<'header'>, 'children'> & {
  heading: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  intro: ReactNode;
  byline: ReactNode;
  dateTime: string;
  dateLabel: string;
};

export const ArticleHeader = forwardRef<HTMLElement, ArticleHeaderProps>(function ArticleHeader(
  { heading, headingAs = 'h1', intro, byline, dateTime, dateLabel, className, ...props },
  ref,
) {
  return (
    <header {...props} ref={ref} className={classes('s2g-article-header', className)}>
      <Typography as={headingAs} variant="title">
        {heading}
      </Typography>
      <p className="s2g-article-header-intro">{intro}</p>
      <p className="s2g-article-header-meta">
        <span>{byline}</span>
        <time dateTime={dateTime}>{dateLabel}</time>
      </p>
    </header>
  );
});
