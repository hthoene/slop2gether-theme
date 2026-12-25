import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { SideNavigation, type SideNavigationProps } from './side-navigation.js';

export type AppShellProps = ControlProps<'div'> & {
  /** Product name, search and global controls in one wrapping row. Holds the menu button too. */
  header?: ReactNode;
  /** Props of the SideNavigation beside the view. */
  navigation?: Omit<SideNavigationProps, 'children'>;
  /** Usually a StatusBar. */
  footer?: ReactNode;
  /** Give the last child the remaining height instead of scrolling the whole view. */
  fill?: boolean;
  /** Target for a SkipLink. */
  mainId?: string;
  children: ReactNode;
};

export const AppShell = forwardRef<HTMLDivElement, AppShellProps>(function AppShell(
  { header, navigation, footer, fill, mainId, children, className, ...props },
  ref,
) {
  const main = (
    <main id={mainId} className="s2g-app-shell-main">
      {children}
    </main>
  );
  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-app-shell', className)}
      data-fill={fill || undefined}
    >
      {header != null && (
        <header className="s2g-app-shell-header">
          {/* SideNavigation fills this slot with its menu button while it is collapsed. */}
          {navigation && <div className="s2g-app-shell-menu" />}
          {header}
        </header>
      )}
      {navigation ? (
        <SideNavigation collapseBelow={720} {...navigation}>
          {main}
        </SideNavigation>
      ) : (
        main
      )}
      {footer != null && <div className="s2g-app-shell-footer">{footer}</div>}
    </div>
  );
});
