'use client';

import { forwardRef, useRef, useState, type KeyboardEvent } from 'react';
import { ActionMenu, type ActionMenuProps } from './action-menu.js';
import { classes, type ControlProps } from './control.js';
import { MenuBarTabIndex } from './menu-bar-context.js';
import { matchLabel } from './typeahead.js';

export type MenuBarMenu = Pick<ActionMenuProps, 'label' | 'items'> & { value: string };

export type MenuBarProps = Omit<ControlProps<'div'>, 'children' | 'role'> &
  Pick<ActionMenuProps, 'onAction' | 'shortcutLabels' | 'ignoreAccents'> & {
    label: string;
    menus: readonly MenuBarMenu[];
  };

function useNavigation(ignoreAccents?: boolean) {
  const search = useRef({ prefix: '', time: 0 });

  return (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const bar = event.currentTarget;
    const buttons = Array.from(
      bar.querySelectorAll<HTMLButtonElement>('.s2g-action-menu > button'),
    );
    const index = buttons.findIndex((button) =>
      button.parentElement?.contains(event.target as Node),
    );
    if (index < 0) return;
    const trigger = buttons[index];
    const rtl = getComputedStyle(bar).direction === 'rtl';
    const typing = event.key.length === 1 && event.key !== ' ';
    if (!typing) search.current.prefix = '';
    let next: HTMLButtonElement | undefined;
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      next = buttons[index + 1] ?? buttons[0];
    } else if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      next = buttons.at(index - 1);
    } else if (event.target === trigger) {
      if (event.key === 'Home') next = buttons[0];
      if (event.key === 'End') next = buttons.at(-1);
      if (typing) {
        next = matchLabel(
          buttons,
          index,
          event,
          search.current,
          (button) => button.textContent,
          ignoreAccents,
        );
      }
    }
    if (!next) return;
    event.preventDefault();
    if (next === trigger) return;
    const open = trigger.getAttribute('aria-expanded') === 'true';
    next.focus();
    next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (open) next.click();
  };
}

export const MenuBar = forwardRef<HTMLDivElement, MenuBarProps>(function MenuBar(
  { label, menus, onAction, shortcutLabels, ignoreAccents, className, onKeyDown, ...props },
  ref,
) {
  const [current, setCurrent] = useState<string>();
  const navigate = useNavigation(ignoreAccents);
  const visible = menus.filter((menu) => menu.items.length);
  const active = visible.find((menu) => menu.value === current) ?? visible[0];
  if (!active) return null;

  return (
    <div
      {...props}
      ref={ref}
      className={classes('s2g-menu-bar', className)}
      role="menubar"
      aria-label={label}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        navigate(event);
      }}
    >
      {visible.map(({ value, label, items }) => (
        <MenuBarTabIndex.Provider key={value} value={value === active.value ? 0 : -1}>
          <ActionMenu
            role="none"
            aria-disabled={props['aria-disabled']}
            label={label}
            items={items}
            onAction={onAction}
            shortcutLabels={shortcutLabels}
            ignoreAccents={ignoreAccents}
            onFocus={() => setCurrent(value)}
          />
        </MenuBarTabIndex.Provider>
      ))}
    </div>
  );
});
