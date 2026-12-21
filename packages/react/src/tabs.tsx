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
  'label' | 'items' | 'unsavedLabel' | 'orientation' | 'activationMode'
> & {
  prefix: string;
  selected: string | undefined;
  select: (value: string) => void;
};

function useTabFocus(items: readonly TabItem[], selected: string | undefined, manual: boolean) {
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
    // Disabling a focused button can move focus to the body before layout effects run.
    const lostFocus = focused.current && active === list.ownerDocument.body;
    if (lostFocus || list.contains(active) || hiddenPanel?.parentElement === list.parentElement) {
      const tab = list.querySelector<HTMLButtonElement>('[aria-selected="true"]');
      (tab ?? list).focus();
    }
  }, [selected, unavailable]);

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

function TabList(props: TabListProps) {
  const { items, prefix, selected, select, activationMode } = props;
  const { label, orientation = 'horizontal', unsavedLabel = 'Unsaved changes' } = props;
  const manual = activationMode === 'manual';
  const { listProps, tabStop, setCursor } = useTabFocus(items, selected, manual);

  return (
    <div role="tablist" aria-label={label} aria-orientation={orientation} {...listProps}>
      {items.map(({ value, label, count, dirty, error, disabled, disabledReason }, index) => {
        const reason = disabled ? disabledReason?.trim() : undefined;
        const message = error?.trim();
        const details = [message, reason].filter(Boolean).join(' ');
        const description = [dirty && unsavedLabel, details].filter(Boolean).join('. ');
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
            onFocus={() => {
              if (manual) setCursor(value);
            }}
            onClick={(event) => {
              event.currentTarget.focus();
              select(value);
            }}
            onKeyDown={(event) => {
              const target = tabNavigationTarget(event.currentTarget, event);
              if (!target) return;
              event.preventDefault();
              if (manual) target.focus();
              else select(target.value);
            }}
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

type TabPanelProps = Pick<TabListProps, 'prefix' | 'selected' | 'select'> & {
  item: TabItem;
  index: number;
};

function TabPanel({ item, index, prefix, selected, select }: TabPanelProps) {
  const hidden = item.value !== selected;
  const ref = useFieldReveal(hidden, item.disabled ? undefined : () => select(item.value));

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
        unsavedLabel={unsavedLabel}
        orientation={orientation}
        activationMode={activationMode}
        label={label}
        items={items}
        prefix={prefix}
        selected={selected}
        select={select}
      />
      {items.map((item, index) => (
        <TabPanel
          key={item.value}
          item={item}
          index={index}
          prefix={prefix}
          selected={selected}
          select={select}
        />
      ))}
    </div>
  );
});
