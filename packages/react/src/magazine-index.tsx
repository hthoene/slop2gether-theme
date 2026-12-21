import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { TextLink } from './text-link.js';

export type MagazineStory = {
  title: string;
  href: string;
  summary?: ReactNode;
  meta?: ReactNode;
};

export type MagazineIndexProps = Omit<ControlProps<'div'>, 'children'> & {
  lead: MagazineStory;
  leadMedia?: ReactNode;
  stories: readonly MagazineStory[];
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
};

export const MagazineIndex = forwardRef<HTMLDivElement, MagazineIndexProps>(function MagazineIndex(
  { lead, leadMedia, stories, headingAs: Heading = 'h2', className, ...props },
  ref,
) {
  function story({ title, href, summary, meta }: MagazineStory) {
    return (
      <>
        <Heading>
          <TextLink href={href}>{title}</TextLink>
        </Heading>
        {summary != null && <p>{summary}</p>}
        {meta != null && <p className="s2g-magazine-index-meta">{meta}</p>}
      </>
    );
  }

  return (
    <div {...props} ref={ref} className={classes('s2g-magazine-index', className)}>
      <div className="s2g-magazine-index-lead">
        {leadMedia}
        {story(lead)}
      </div>
      {stories.length > 0 && (
        <ul role="list">
          {stories.map((item) => (
            <li key={item.href}>{story(item)}</li>
          ))}
        </ul>
      )}
    </div>
  );
});
