import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';

export type NoticeProps = Omit<ComponentPropsWithoutRef<'div'>, 'style'> &
  Pick<ControlProps<'button'>, 'style'> & {
    variant?: 'info' | 'warning' | 'error';
    label: string;
    children: ReactNode;
  };

export const Notice = forwardRef<HTMLDivElement, NoticeProps>(function Notice(
  { variant = 'info', label, children, className, role = 'note', ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      role={role}
      className={classes('s2g-notice', className)}
      data-variant={variant}
    >
      <strong className="s2g-notice-label">{label}</strong>
      {children}
    </div>
  );
});
