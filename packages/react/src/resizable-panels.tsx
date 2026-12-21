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
import { classes, type ControlProps } from './control.js';

export type ResizablePanelsProps = Omit<ControlProps<'div'>, 'children'> & {
  children: [ReactNode, ReactNode];
  firstLabel: string;
  secondLabel: string;
  size?: number;
  defaultSize?: number;
  onSizeChange?: (size: number) => void;
  stackBelow?: number;
};

const minimum = 25;
const maximum = 75;

function clamp(size: number) {
  return Math.max(minimum, Math.min(maximum, Math.round(size)));
}

function usePanelLayout(stackBelow: number) {
  const separator = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(false);

  useLayoutEffect(() => {
    const root = separator.current!.parentElement!;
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
  change: (size: number) => void;
};

type Drag = {
  id: number;
  stacked: boolean;
  start: number;
  size: number;
  scale: number;
};

function usePanelControls(stacked: boolean, size: number, change: (size: number) => void) {
  const drag = useRef<Drag | null>(null);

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
    const available =
      handle.previousElementSibling!.getBoundingClientRect()[axis] +
      handle.nextElementSibling!.getBoundingClientRect()[axis];
    if (!available) return;
    handle.setPointerCapture(event.pointerId);
    handle.focus({ preventScroll: true });
    drag.current = {
      id: event.pointerId,
      stacked,
      start: stacked ? event.clientY : event.clientX,
      size,
      scale: (direction(handle, stacked) * 100) / available,
    };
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

  return { onKeyDown, onPointerDown, onPointerMove, onLostPointerCapture };
}

function Separator({ firstId, label, size, change, stackBelow }: SeparatorProps) {
  const { separator, stacked } = usePanelLayout(stackBelow);
  const controls = usePanelControls(stacked, size, change);

  return (
    <div
      {...controls}
      ref={separator}
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-controls={firstId}
      aria-orientation={stacked ? 'horizontal' : 'vertical'}
      aria-valuemin={minimum}
      aria-valuemax={maximum}
      aria-valuenow={size}
      aria-valuetext={size + '%'}
    />
  );
}

export const ResizablePanels = forwardRef<HTMLDivElement, ResizablePanelsProps>(
  function ResizablePanels({ children, firstLabel, secondLabel, stackBelow = 480, ...rest }, ref) {
    const { size, defaultSize = 50, onSizeChange, className, style, ...props } = rest;
    const firstId = useId();
    const [localSize, setLocalSize] = useState(defaultSize);
    const current = clamp(size ?? localSize);
    function change(value: number) {
      const next = clamp(value);
      if (next === current) return;
      if (size === undefined) setLocalSize(next);
      onSizeChange?.(next);
    }

    const layout: ControlProps<'div'>['style'] = { ...style, '--s2g-panel-size': current };

    return (
      <div
        {...props}
        ref={ref}
        className={classes('s2g-resizable-panels', className)}
        style={layout}
      >
        <div id={firstId} role="group" aria-label={firstLabel} tabIndex={0}>
          {children[0]}
        </div>
        <Separator
          firstId={firstId}
          label={firstLabel}
          size={current}
          change={change}
          stackBelow={stackBelow}
        />
        <div role="group" aria-label={secondLabel} tabIndex={0}>
          {children[1]}
        </div>
      </div>
    );
  },
);
