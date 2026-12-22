'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { tabNavigationTarget } from '@slop2gether/theme/components/tabs.mjs';
import { classes, type ControlProps } from './control.js';
import { useFieldReveal } from './field-reveal.js';
import { useTexts } from './language.js';

export const tabsTexts = {
  unsavedLabel: 'Unsaved changes',
};

export type TabItem = {
  value: string;
  label: string;
  dirty?: boolean;
  error?: string | null;
  count?: number | string | null;
  panel: ReactNode;
  disabled?: boolean;
  disabledReason?: string;
};

export type TabsProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'defaultValue' | 'style'
> &
  Pick<ControlProps<'button'>, 'style'> & {
    label: string;
    items: readonly TabItem[];
    unsavedLabel?: string;
    orientation?: 'horizontal' | 'vertical';
    activationMode?: 'automatic' | 'manual';
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
  };

const useFocusEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type TabListProps = Pick<
  TabsProps,
  'label' | 'items' | 'unsavedLabel' | 'orientation' | 'activationMode' | 'aria-disabled'
> & {
  prefix: string;
  removedPanelFocus: { current: boolean };
  selected: string | undefined;
  select: (value: string) => void;
};

function useTabFocus({ items, selected, activationMode, removedPanelFocus }: TabListProps) {
  const manual = activationMode === 'manual';
  const [cursor, setCursor] = useState<string>();
  const unavailable =
    cursor !== undefined && !items.some((item) => item.value === cursor && !item.disabled);
  const tabStop = manual && !unavailable ? (cursor ?? selected) : selected;
  const ref = useRef<HTMLDivElement>(null);
  const focused = useRef(false);

  useFocusEffect(() => {
    const list = ref.current;
    const active = list?.ownerDocument.activeElement;
    if (!list || !active) return;
    const hiddenPanel = active.closest('[role="tabpanel"][hidden]');
    const lostFocus =
      (focused.current || removedPanelFocus.current) && active === list.ownerDocument.body;
    if (lostFocus || list.contains(active) || hiddenPanel?.parentElement === list.parentElement) {
      const tab = list.querySelector<HTMLButtonElement>('[aria-selected="true"]');
      (tab ?? list).focus();
    }
  }, [selected, unavailable, removedPanelFocus]);

  const listProps = {
    ref,
    tabIndex: selected === undefined ? -1 : undefined,
    onFocus() {
      focused.current = true;
    },
    onBlur() {
      focused.current = false;
      setCursor(undefined);
    },
  };
  return { listProps, tabStop, setCursor };
}

function tabHandlers(
  props: TabListProps,
  setCursor: (value: string) => void,
): ControlProps<'button'> {
  const locked = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const manual = props.activationMode === 'manual';

  return {
    onFocus(event) {
      if (manual) setCursor(event.currentTarget.value);
    },
    onMouseDown(event) {
      if (locked) event.preventDefault();
    },
    onClick(event) {
      if (locked) return;
      event.currentTarget.focus();
      props.select(event.currentTarget.value);
    },
    onKeyDown(event) {
      const target = tabNavigationTarget(event.currentTarget, event);
      if (!target) return;
      event.preventDefault();
      if (locked) return;
      if (manual) target.focus();
      else props.select(target.value);
    },
  };
}

function TabList(props: TabListProps) {
  const { items, prefix, selected } = props;
  const { label, orientation = 'horizontal', unsavedLabel } = props;
  const texts = useTexts('Tabs', tabsTexts, { unsavedLabel });
  const { listProps, tabStop, setCursor } = useTabFocus(props);
  const handlers = tabHandlers(props, setCursor);

  return (
    <div
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      aria-disabled={props['aria-disabled']}
      {...listProps}
    >
      {items.map(({ value, label, count, dirty, error, disabled, disabledReason }, index) => {
        const reason = disabled ? disabledReason?.trim() : undefined;
        const message = error?.trim();
        const details = [message, reason].filter(Boolean).join(' ');
        const description = [dirty && texts.unsavedLabel, details].filter(Boolean).join('. ');
        return (
          <button
            key={value}
            type="button"
            role="tab"
            disabled={disabled}
            id={`${prefix}-tab-${index}`}
            aria-controls={`${prefix}-panel-${index}`}
            data-dirty={dirty}
            aria-description={description || undefined}
            aria-selected={value === selected}
            tabIndex={value === tabStop ? 0 : -1}
            value={value}
            {...handlers}
          >
            {label}
            {count != null && <span className="s2g-tab-count">{count}</span>}
            {error !== undefined && (
              <span className="s2g-tab-error" aria-hidden="true">
                {message ? '!' : null}
              </span>
            )}
            {reason && <small aria-hidden="true">{reason}</small>}
          </button>
        );
      })}
    </div>
  );
}

type TabPanelProps = Pick<TabListProps, 'prefix' | 'selected' | 'select' | 'removedPanelFocus'> & {
  item: TabItem;
  index: number;
};

function TabPanel({ item, index, prefix, selected, select, removedPanelFocus }: TabPanelProps) {
  const hidden = item.value !== selected;
  const ref = useFieldReveal(hidden, item.disabled ? undefined : () => select(item.value));

  useFocusEffect(() => {
    const panel = ref.current!;
    return () => {
      if (panel.contains(panel.ownerDocument.activeElement)) removedPanelFocus.current = true;
    };
  }, [ref, removedPanelFocus]);

  return (
    <div
      ref={ref}
      role="tabpanel"
      id={`${prefix}-panel-${index}`}
      aria-labelledby={`${prefix}-tab-${index}`}
      hidden={hidden}
      tabIndex={0}
    >
      {item.panel}
    </div>
  );
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    label,
    items,
    unsavedLabel,
    orientation,
    activationMode,
    'aria-disabled': ariaDisabled,
    value,
    defaultValue,
    onValueChange,
    className,
    ...props
  },
  ref,
) {
  const prefix = useId();
  const first = items.find((item) => !item.disabled)?.value;
  const [current, setCurrent] = useState(defaultValue ?? first);
  const removedPanelFocus = useRef(false);
  // Panel cleanup runs before removal. Clear the flag after the list handles this commit.
  useFocusEffect(() => {
    removedPanelFocus.current = false;
  });
  if (!items.length) return null;
  const selected =
    items.find((item) => !item.disabled && item.value === (value ?? current))?.value ?? first;
  if (value === undefined && current !== selected) setCurrent(selected);

  function select(next: string) {
    if (next === selected) return;
    if (value === undefined) setCurrent(next);
    onValueChange?.(next);
  }

  return (
    <div {...props} className={classes('s2g-tabs', className)} ref={ref}>
      <TabList
        aria-disabled={ariaDisabled}
        unsavedLabel={unsavedLabel}
        orientation={orientation}
        activationMode={activationMode}
        label={label}
        items={items}
        prefix={prefix}
        removedPanelFocus={removedPanelFocus}
        selected={selected}
        select={select}
      />
      {items.map((item, index) => (
        <TabPanel
          key={item.value}
          item={item}
          index={index}
          prefix={prefix}
          removedPanelFocus={removedPanelFocus}
          selected={selected}
          select={select}
        />
      ))}
    </div>
  );
});
