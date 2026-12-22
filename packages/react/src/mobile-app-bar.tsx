'use client';

import { forwardRef, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { useTexts } from './language.js';

export const mobileAppBarTexts = {
  clearLabel: 'Clear selection',
};

type Back = { label: string } & (
  { href: string; onClick?: never } | { href?: never; onClick: () => void }
);

export type MobileAppBarProps = Omit<ControlProps<'header'>, 'children'> & {
  heading: string;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  back?: Back;
  actions?: ReactNode;
  selection?: {
    label: string;
    clearLabel?: string;
    onClear: () => void;
    actions: ReactNode;
  };
};

function Navigation({ back, selection }: Pick<MobileAppBarProps, 'back' | 'selection'>) {
  const texts = useTexts('MobileAppBar', mobileAppBarTexts);
  if (!selection && !back) return null;
  const icon = (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={selection ? 'M6 6l12 12M6 18L18 6' : 'M11 5l-7 7 7 7M4 12h16'} />
    </svg>
  );
  if (!selection && back?.href !== undefined) {
    return (
      <a href={back.href} aria-label={back.label}>
        {icon}
      </a>
    );
  }
  return (
    <button
      type="button"
      aria-label={selection ? (selection.clearLabel ?? texts.clearLabel) : back?.label}
      onClick={selection?.onClear ?? back?.onClick}
    >
      {icon}
    </button>
  );
}

export const MobileAppBar = forwardRef<HTMLElement, MobileAppBarProps>(function MobileAppBar(
  { heading, headingAs: Heading = 'h1', back, actions, selection, className, ...props },
  ref,
) {
  const commands = selection ? selection.actions : actions;
  return (
    <header
      {...props}
      ref={ref}
      className={classes('s2g-mobile-app-bar', className)}
      data-selection={selection ? '' : undefined}
    >
      <Navigation back={back} selection={selection} />
      <div className="s2g-mobile-app-bar-title">
        <Heading title={heading}>{heading}</Heading>
        <span role="status">{selection?.label}</span>
      </div>
      {commands && <div className="s2g-mobile-app-bar-actions">{commands}</div>}
    </header>
  );
});
