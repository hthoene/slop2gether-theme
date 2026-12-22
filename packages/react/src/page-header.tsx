'use client';

import { forwardRef, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { connectPageHeaderActions } from '@slop2gether/theme/components/page-header.mjs';
import { ActionMenu, type ActionMenuItem, type ActionMenuProps } from './action-menu.js';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';

type SecondaryActions = Pick<
  ActionMenuProps,
  'label' | 'iconOnly' | 'onAction' | 'ignoreAccents' | 'shortcutLabels'
> & {
  items: readonly (Omit<ActionMenuItem, 'children' | 'backLabel' | 'checked'> & {
    children?: never;
    checked?: never;
  })[];
};

export type PageHeaderProps = Omit<ControlProps<'header'>, 'children'> & {
  heading: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  description?: ReactNode;
  actions?: ReactNode;
  secondaryActions?: SecondaryActions;
};

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function PageCommands(commands: SecondaryActions) {
  const { items, onAction, label, iconOnly, ignoreAccents, shortcutLabels } = commands;
  const secondary = useRef<HTMLDivElement>(null);
  useClientLayoutEffect(() => connectPageHeaderActions(secondary.current!), []);

  return (
    <>
      <div ref={secondary} className="s2g-page-header-secondary">
        <div>
          {items.map(({ value, label, disabled, variant }) => (
            <Button
              key={value}
              value={value}
              disabled={disabled}
              variant={variant}
              onClick={() => onAction(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <ActionMenu {...{ items, onAction, label, iconOnly, ignoreAccents, shortcutLabels }} />
    </>
  );
}

export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(function PageHeader(
  {
    heading,
    headingAs: Heading = 'h1',
    description,
    actions,
    secondaryActions,
    className,
    ...props
  },
  ref,
) {
  const commands = secondaryActions?.items.length ? secondaryActions : null;
  return (
    <header {...props} ref={ref} className={classes('s2g-page-header', className)}>
      <div className="s2g-page-header-content">
        <Heading className="s2g-page-header-title">{heading}</Heading>
        {description && <p className="s2g-page-header-description">{description}</p>}
      </div>
      {(actions || commands) && (
        <div className="s2g-page-header-actions">
          {actions}
          {commands && <PageCommands {...commands} />}
        </div>
      )}
    </header>
  );
});
