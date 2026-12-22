'use client';

import {
  Fragment,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { Button } from './button.js';
import type { ActionMenuItem, ActionMenuProps } from './action-menu.js';
import { Divider } from './divider.js';
import { KeyboardShortcut } from './keyboard-shortcut.js';
import { MenuBarTabIndex } from './menu-bar-context.js';
import { placeMenu, trackMenu, type MenuAnchor } from './menu-position.js';
import { shortcutSteps } from './shortcut-hint.js';
import { matchLabel } from './typeahead.js';
import { useTexts } from './language.js';

export const actionMenuTexts = {
  backLabel: 'Back',
};

type MenuEntry = ActionMenuProps['items'][number];

type MenuLevel = { path: string[]; restore?: string; last?: boolean };

function useLevel(items: readonly MenuEntry[]) {
  const [level, setLevel] = useState<MenuLevel>({ path: [] });
  let parent: ActionMenuItem | undefined;
  const path: string[] = [];
  for (const value of level.path) {
    const group = items.find((item) => item.value === value);
    if (!group || !('children' in group) || !group.children?.length || group.disabled) break;
    path.push(value);
    parent = group;
    items = group.children;
  }
  const reset = (last: boolean) => setLevel({ path: [], last });
  const enter = (value: string) => setLevel({ path: [...path, value] });
  const back = parent
    ? () => setLevel({ path: path.slice(0, -1), restore: parent.value })
    : undefined;

  return { level, parent, commands: items, enter, back, reset };
}

function focusLevel(anchor: MenuAnchor, panel: HTMLDivElement, level: MenuLevel) {
  placeMenu(anchor, panel);
  panel.scrollTop = 0;
  const commands = Array.from(panel.querySelectorAll<HTMLButtonElement>('button[value]'));
  const target = level.last
    ? commands.at(-1)
    : commands.find((item) => item.value === level.restore);
  (target ?? commands[0])?.focus();
}

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function useMenu(disabled: boolean, items: readonly MenuEntry[], onOpen?: () => void) {
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const search = useRef({ prefix: '', time: 0 });
  const [anchor, setAnchor] = useState<MenuAnchor>();
  const open = !!anchor;
  const opener = useRef<HTMLElement | null>(null);
  const navigation = useLevel(items);
  const { level, parent } = navigation;

  useFocusEffect(() => {
    search.current.prefix = '';
    if (!disabled && anchor && menu.current) {
      focusLevel(anchor, menu.current, level);
    }
  }, [disabled, anchor, level, parent?.value]);

  useFocusEffect(() => {
    const trigger = button.current;
    const panel = menu.current;
    if (!trigger || !panel || disabled) {
      const restoreFocus = panel?.contains(document.activeElement);
      panel?.hidePopover();
      if (restoreFocus) opener.current?.focus({ preventScroll: true });
      setAnchor(undefined);
      return;
    }
    function sync(event: ToggleEvent) {
      if (event.newState !== 'closed') return;
      setAnchor(undefined);
      if (document.activeElement === document.body) opener.current?.focus({ preventScroll: true });
    }
    panel.addEventListener('beforetoggle', sync);
    return () => panel.removeEventListener('beforetoggle', sync);
  }, [disabled]);

  useEffect(() => {
    if (anchor && menu.current) return trackMenu(anchor, menu.current);
  }, [anchor]);

  function close(restore = true) {
    if (!restore) opener.current = null;
    menu.current?.hidePopover();
    opener.current?.focus({ preventScroll: true });
  }

  function show(last = false, origin?: MenuAnchor) {
    if (disabled || !button.current) return;
    const next = origin ?? { target: button.current };
    next.target.focus({ preventScroll: true });
    opener.current = next.target;
    onOpen?.();
    setAnchor(next);
    menu.current?.showPopover();
    navigation.reset(last);
  }

  return { button, menu, open, close, show, search, locked: disabled, ...navigation };
}

function navigate(
  event: KeyboardEvent<HTMLDivElement>,
  { close, back, enter, search }: ReturnType<typeof useMenu>,
  ignoreAccents?: boolean,
) {
  if (event.defaultPrevented || event.nativeEvent.isComposing) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const typing = event.key.length === 1 && event.key !== ' ';
  if (!typing) search.current.prefix = '';
  if (event.key === 'Tab') return close();
  const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
  if (event.key === 'Escape' || (back && event.key === (rtl ? 'ArrowRight' : 'ArrowLeft'))) {
    event.preventDefault();
    event.stopPropagation();
    return (back ?? close)();
  }
  if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
    const item = event.target as HTMLButtonElement;
    if (item.getAttribute('aria-haspopup') === 'menu') {
      event.preventDefault();
      if (item.getAttribute('aria-disabled') !== 'true') enter(item.value);
    }
    return;
  }
  const items = Array.from(event.currentTarget.querySelectorAll('button'));
  const current = items.indexOf(event.target as HTMLButtonElement);
  let next: HTMLButtonElement | undefined;
  switch (event.key) {
    case 'Home':
      next = items[0];
      break;
    case 'End':
      next = items.at(-1);
      break;
    case 'ArrowDown':
      next = items[current + 1] ?? items[0];
      break;
    case 'ArrowUp':
      next = items.at(current - 1);
      break;
    default:
      if (!typing) return;
      next = matchLabel(
        items,
        current,
        event,
        search.current,
        (item) => item.firstChild?.nodeValue,
        ignoreAccents,
      );
  }
  event.preventDefault();
  next?.focus();
}

type MenuTriggerProps = Pick<ActionMenuProps, 'label' | 'iconOnly' | 'disabled'> & {
  id: string;
  context?: boolean;
  controls: ReturnType<typeof useMenu>;
};

function MenuTrigger({ id, label, iconOnly, disabled, controls, context }: MenuTriggerProps) {
  const { button, open, close, show } = controls;
  const tabIndex = useContext(MenuBarTabIndex);
  const inBar = tabIndex !== undefined;
  return (
    <Button
      id={id}
      ref={button}
      role={inBar ? 'menuitem' : undefined}
      tabIndex={tabIndex}
      onPointerEnter={(event) => {
        if (!inBar || open || event.pointerType !== 'mouse') return;
        const bar = event.currentTarget.closest('[role="menubar"]');
        if (bar?.querySelector(':popover-open')) show();
      }}
      disabled={disabled}
      aria-disabled={controls.locked && !disabled ? true : undefined}
      aria-label={iconOnly ? label : undefined}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={id + '-menu'}
      popoverTarget={id + '-menu'}
      onClick={(event) => {
        event.preventDefault();
        if (open) close();
        else show();
      }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        show(event.key === 'ArrowUp');
      }}
    >
      {!iconOnly && label}
      {context && (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="3" cy="8" r="1.5" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="13" cy="8" r="1.5" />
        </svg>
      )}
      {!inBar && !context && (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="m4 6 4 4 4-4" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </Button>
  );
}

type MenuActions = Pick<ActionMenuProps, 'onAction' | 'shortcutLabels'> & { reasonId: string };

function renderEntry(entry: MenuEntry, controls: ReturnType<typeof useMenu>, actions: MenuActions) {
  if (!('options' in entry)) return renderCommand(entry, controls, actions);
  const { label, options, selectedValue } = entry;
  if (!options.length) return renderCommand({ ...entry, disabled: true }, controls, actions);
  const selected = options.find((option) => option.value === selectedValue) ?? options[0];
  return (
    <div role="group" aria-label={label}>
      <div aria-hidden="true">{label}</div>
      {options.map((option, index) => {
        const { value, label, disabled, disabledReason, shortcut } = option;
        return renderCommand(
          { value, label, disabled, disabledReason, shortcut },
          controls,
          { ...actions, reasonId: actions.reasonId + '-' + index },
          option === selected,
        );
      })}
    </div>
  );
}

function renderCommand(
  { value, label, variant, shortcut, disabled, disabledReason, children, checked }: ActionMenuItem,
  { close, enter, locked }: ReturnType<typeof useMenu>,
  { onAction, shortcutLabels, reasonId }: MenuActions,
  selected?: boolean,
) {
  const radio = selected !== undefined;
  const toggle = !children && checked !== undefined;
  const unavailable = children?.length === 0 || disabled;
  const reason = unavailable ? disabledReason?.trim() : undefined;
  return (
    <button
      key={value}
      value={value}
      type="button"
      role={radio ? 'menuitemradio' : toggle ? 'menuitemcheckbox' : 'menuitem'}
      data-variant={children || toggle || radio ? undefined : variant}
      aria-checked={toggle ? checked : selected}
      aria-disabled={unavailable}
      aria-describedby={reason ? reasonId : undefined}
      aria-haspopup={children ? 'menu' : undefined}
      aria-expanded={children ? false : undefined}
      tabIndex={-1}
      onClick={() => {
        if (locked || unavailable) return;
        if (children) return enter(value);
        if (!toggle) close();
        if (!selected) onAction(value);
      }}
    >
      {label}
      {!children && shortcut && (
        <KeyboardShortcut sequence={shortcutSteps(shortcut)} labels={shortcutLabels} />
      )}
      {reason && (
        <small id={reasonId} aria-hidden="true">
          {reason}
        </small>
      )}
    </button>
  );
}

type CommandMenuProps = Omit<MenuTriggerProps, 'id'> &
  Pick<ActionMenuProps, 'onAction' | 'ignoreAccents' | 'shortcutLabels'>;

export function CommandMenu({
  label,
  iconOnly,
  disabled,
  controls,
  context,
  onAction,
  ignoreAccents,
  shortcutLabels,
}: CommandMenuProps) {
  const texts = useTexts('ActionMenu', actionMenuTexts);
  const id = useId();
  const { button, menu, parent, commands, back } = controls;
  return (
    <>
      <MenuTrigger {...{ id, label, iconOnly, disabled, controls, context }} />
      <div
        id={id + '-menu'}
        ref={menu}
        popover="auto"
        role="menu"
        aria-labelledby={parent ? undefined : id}
        aria-label={parent?.label}
        onKeyDown={(event) => navigate(event, controls, ignoreAccents)}
        onBlur={(event) => {
          const target = event.relatedTarget;
          if (
            target &&
            target !== button.current &&
            !event.currentTarget.contains(target) &&
            event.currentTarget.matches(':popover-open')
          ) {
            controls.close(false);
          }
        }}
      >
        {parent && (
          <button type="button" role="menuitem" data-back="" tabIndex={-1} onClick={back}>
            {parent.backLabel ?? texts.backLabel}
          </button>
        )}
        {commands.map((item, index) => (
          <Fragment key={item.value}>
            {index > 0 && item.separatorBefore && <Divider />}
            {renderEntry(item, controls, {
              onAction,
              shortcutLabels,
              reasonId: id + '-reason-' + index,
            })}
          </Fragment>
        ))}
      </div>
    </>
  );
}
