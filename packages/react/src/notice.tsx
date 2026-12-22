'use client';

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { useTexts } from './language.js';

export const noticeTexts = {
  dismissLabel: (label: string) => `Dismiss ${label}`,
};

export type NoticeProps = Omit<ComponentPropsWithoutRef<'div'>, 'style'> &
  Pick<ControlProps<'button'>, 'style'> & {
    variant?: 'info' | 'warning' | 'error';
    label: string;
    children: ReactNode;
    onDismiss?: () => void;
    dismissLabel?: string;
  };

export const Notice = forwardRef<HTMLDivElement, NoticeProps>(function Notice(
  {
    variant = 'info',
    label,
    children,
    onDismiss,
    dismissLabel,
    className,
    role = 'note',
    ...props
  },
  ref,
) {
  const texts = useTexts('Notice', noticeTexts);
  const title = <strong className="s2g-notice-label">{label}</strong>;
  return (
    <div
      {...props}
      ref={ref}
      role={role}
      className={classes('s2g-notice', className)}
      data-variant={variant}
    >
      {onDismiss ? (
        <div className="s2g-notice-header">
          {title}
          <IconButton
            type="button"
            label={dismissLabel?.trim() || texts.dismissLabel(label)}
            aria-disabled={props['aria-disabled']}
            onClick={() => onDismiss()}
          >
            <svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 3l10 10M13 3 3 13" />
            </svg>
          </IconButton>
        </div>
      ) : (
        title
      )}
      <div className="s2g-notice-body">{children}</div>
    </div>
  );
});
