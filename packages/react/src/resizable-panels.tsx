'use client';

import {
  forwardRef,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { useFieldReveal } from './field-reveal.js';
import { useNumbers, useTexts } from './language.js';

export const resizablePanelsTexts = {
  unsavedLabel: 'Unsaved changes',
};

export type ResizablePanelsProps = Omit<ControlProps<'div'>, 'children'> & {
  children: [ReactNode, ReactNode];
  firstLabel: string;
  secondLabel: string;
  size?: number;
  defaultSize?: number;
  collapsible?: {
    panel: 'first' | 'second';
    collapseLabel: string;
    expandLabel: string;
    dirty?: boolean;
    unsavedLabel?: string;
    error?: string | null;
  };
  resetLabel?: string;
  minSize?: number;
  maxSize?: number;
  onSizeChange?: (size: number) => void;
  stackBelow?: number;
};

function percentage(value: number | undefined, fallback: number) {
  if (value === undefined || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function panelDivider(handle: HTMLElement) {
  return handle.closest('.s2g-panel-divider') ?? handle;
}

function usePanelLayout(stackBelow: number) {
  const separator = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(false);

  useLayoutEffect(() => {
    const root = panelDivider(separator.current!).parentElement!;
    const resize = () => {
      if (root.clientWidth) setStacked(root.clientWidth < stackBelow);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    return () => observer.disconnect();
  }, [stackBelow]);

  return { separator, stacked };
}

function direction(handle: HTMLElement, stacked: boolean) {
  return !stacked && getComputedStyle(handle).direction === 'rtl' ? -1 : 1;
}

type SeparatorProps = {
  firstId: string;
  label: string;
  stackBelow: number;
  size: number;
  minimum: number;
  maximum: number;
  change: (size: number) => void;
  resetLabel?: string;
  resetSize: number;
  collapsed: boolean;
  disabled: boolean;
  toggle?: ReactNode;
};

type Drag = {
  handle: HTMLElement;
  id: number;
  stacked: boolean;
  start: number;
  size: number;
  scale: number;
};

function usePanelDrag(disabled: boolean) {
  const drag = useRef<Drag | null>(null);

  useLayoutEffect(() => {
    if (!disabled || !drag.current) return;
    const { handle, id } = drag.current;
    drag.current = null;
    if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
  }, [disabled]);

  return drag;
}

function usePanelControls(stacked: boolean, props: SeparatorProps) {
  const { size, minimum, maximum, change, disabled } = props;
  const drag = usePanelDrag(disabled);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const [back, forward] = stacked ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
    const step = direction(event.currentTarget, stacked) * 5;
    if (event.key === 'Home') change(minimum);
    else if (event.key === 'End') change(maximum);
    else if (event.key === back) change(size - step);
    else if (event.key === forward) change(size + step);
    else return;
    event.preventDefault();
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary || drag.current) return;
    const handle = event.currentTarget;
    const axis = stacked ? 'height' : 'width';
    const divider = panelDivider(handle);
    const available =
      divider.previousElementSibling!.getBoundingClientRect()[axis] +
      divider.nextElementSibling!.getBoundingClientRect()[axis];
    if (!available) return;
    handle.setPointerCapture(event.pointerId);
    drag.current = {
      handle,
      id: event.pointerId,
      stacked,
      start: stacked ? event.clientY : event.clientX,
      size,
      scale: (direction(handle, stacked) * 100) / available,
    };
    handle.focus({ preventScroll: true });
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const origin = drag.current;
    if (!origin || origin.id !== event.pointerId || origin.stacked !== stacked) return;
    const position = stacked ? event.clientY : event.clientX;
    change(origin.size + (position - origin.start) * origin.scale);
  }

  function onLostPointerCapture(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }

  if (disabled) return { 'aria-disabled': true };
  return { onKeyDown, onPointerDown, onPointerMove, onLostPointerCapture };
}

function Separator(props: SeparatorProps) {
  const { firstId, label, size, minimum, maximum, stackBelow } = props;
  const { separator, stacked } = usePanelLayout(stackBelow);
  const controls = usePanelControls(stacked, props);
  const { percent } = useNumbers();

  const handle = (
    <div
      {...controls}
      ref={separator}
      hidden={props.collapsed}
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-controls={firstId}
      aria-orientation={stacked ? 'horizontal' : 'vertical'}
      aria-valuemin={minimum}
      aria-valuemax={maximum}
      aria-valuenow={size}
      aria-valuetext={percent(size)}
    />
  );
  const { resetLabel, resetSize, change } = props;
  if (!resetLabel && props.toggle === undefined) return handle;

  return (
    <div className="s2g-panel-divider">
      {handle}
      {props.toggle}
      {resetLabel && !props.collapsed && (
        <Button
          aria-label={resetLabel}
          title={resetLabel}
          aria-controls={firstId}
          aria-disabled={props.disabled || size === resetSize || undefined}
          onClick={() => change(resetSize)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 4v6h6 M3 10a9 9 0 1 1 2 8" />
          </svg>
        </Button>
      )}
    </div>
  );
}

function usePanelRestore(size: number, change: (size: number) => void) {
  const previousSplit = useRef(50);
  useLayoutEffect(() => {
    if (size > 0 && size < 100) previousSplit.current = size;
  }, [size]);

  return () => change(previousSplit.current);
}

function usePanelToggle(
  option: ResizablePanelsProps['collapsible'],
  size: number,
  firstId: string,
  secondId: string,
  change: (size: number) => void,
  disabled: boolean,
) {
  const { unsavedLabel } = useTexts('ResizablePanels', resizablePanelsTexts, {
    unsavedLabel: option?.unsavedLabel,
  });
  const [collapsedPanel, setCollapsedPanel] = useState<'first' | 'second'>();
  const restore = usePanelRestore(size, change);
  const atLimit = size === 0 || size === 100;

  function expand() {
    setCollapsedPanel(undefined);
    if (atLimit) restore();
  }

  const collapsed = !!option && !atLimit && collapsedPanel === option.panel;
  const firstHidden = size === 0 || (collapsed && collapsedPanel === 'first');
  const secondHidden = size === 100 || (collapsed && collapsedPanel === 'second');
  const first = { hidden: firstHidden, ref: useFieldReveal(firstHidden, expand) };
  const second = { hidden: secondHidden, ref: useFieldReveal(secondHidden, expand) };
  const panels = { first, second, collapsed };
  if (!option) return { ...panels, toggle: undefined };
  if (atLimit) return { ...panels, toggle: null };

  const { panel, collapseLabel, expandLabel } = option;
  const label = collapsed ? expandLabel : collapseLabel;
  const dirty = collapsed ? option.dirty : undefined;
  const error = collapsed ? option.error?.trim() : undefined;
  const description = [dirty && unsavedLabel, error].filter(Boolean).join('. ');
  const toggle = (
    <Button
      aria-label={label}
      data-dirty={dirty}
      aria-description={description || undefined}
      title={description ? `${label} — ${description}` : label}
      aria-controls={panel === 'first' ? firstId : secondId}
      aria-expanded={!collapsed}
      aria-disabled={disabled || undefined}
      onClick={() => setCollapsedPanel(collapsed ? undefined : panel)}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={panel === 'first' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
      </svg>
      {error && (
        <span className="s2g-panel-error" aria-hidden="true">
          !
        </span>
      )}
    </Button>
  );
  return { ...panels, toggle };
}

export const ResizablePanels = forwardRef<HTMLDivElement, ResizablePanelsProps>(
  function ResizablePanels({ children, firstLabel, secondLabel, stackBelow = 480, ...rest }, ref) {
    const { 'aria-disabled': ariaDisabled, minSize, maxSize, ...attributes } = rest;
    const { resetLabel, collapsible, size, defaultSize = 50, onSizeChange, ...root } = attributes;
    const { className, style, ...props } = root;
    const disabled = ariaDisabled === true || ariaDisabled === 'true';
    const minimum = percentage(minSize, 25);
    const maximum = Math.max(minimum, percentage(maxSize, 75));
    const clamp = (value: number) => Math.max(minimum, Math.min(maximum, percentage(value, 50)));
    const firstId = useId();
    const secondId = useId();
    const [localSize, setLocalSize] = useState(defaultSize);
    const current = clamp(size ?? localSize);
    const [initialSize] = useState(current);

    function change(value: number) {
      const next = clamp(value);
      if (next === current) return;
      if (size === undefined) setLocalSize(next);
      onSizeChange?.(next);
    }

    const { first, second, collapsed, toggle } = usePanelToggle(
      collapsible,
      current,
      firstId,
      secondId,
      change,
      disabled,
    );
    const layout: ControlProps<'div'>['style'] = { ...style, '--s2g-panel-size': current };

    return (
      <div
        {...props}
        ref={ref}
        className={classes('s2g-resizable-panels', className)}
        style={layout}
      >
        <div {...first} id={firstId} role="group" aria-label={firstLabel} tabIndex={0}>
          {children[0]}
        </div>
        <Separator
          firstId={firstId}
          label={firstLabel}
          size={current}
          minimum={minimum}
          maximum={maximum}
          change={change}
          collapsed={collapsed}
          disabled={disabled}
          toggle={toggle}
          resetLabel={resetLabel}
          resetSize={clamp(initialSize)}
          stackBelow={stackBelow}
        />
        <div {...second} id={secondId} role="group" aria-label={secondLabel} tabIndex={0}>
          {children[1]}
        </div>
      </div>
    );
  },
);
