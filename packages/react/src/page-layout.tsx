import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type PageLayoutProps = ControlProps<'div'> & {
  /** Usually a SiteHeader. Rendered before `main`. */
  header?: ReactNode;
  /** Usually a SiteFooter. Stays at the end of the window on short pages. */
  footer?: ReactNode;
  /** `narrow` suits forms and single articles. */
  width?: 'wide' | 'narrow';
  /** Target for a SkipLink. */
  mainId?: string;
  children: ReactNode;
};

export const PageLayout = forwardRef<HTMLDivElement, PageLayoutProps>(function PageLayout(
  { header, footer, width, mainId, children, className, ...props },
  ref,
) {
  return (
    <div {...props} ref={ref} className={classes('s2g-page-layout', className)} data-width={width}>
      {header}
      <main id={mainId}>{children}</main>
      {footer}
    </div>
  );
});
