import { forwardRef, useRef, useState, type ReactNode } from 'react';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { SegmentedControl } from './segmented-control.js';
import { Slider } from './slider.js';

export type PhotoAdjustment = {
  id: string;
  label: string;
  icon?: ReactNode;
  min: number;
  max: number;
  step?: number;
  neutral: number;
  value: number;
  formatValue?: (value: number) => string;
};

export type PhotoAdjustmentsProps = Omit<ControlProps<'div'>, 'onChange'> & {
  tools: readonly PhotoAdjustment[];
  onValueChange: (id: string, value: number) => void;
  labels?: {
    tools?: string;
    changed?: string;
    decrease?: string;
    increase?: string;
    reset?: string;
  };
};

function ToolLabel({ tool, changed }: { tool: PhotoAdjustment; changed: string }) {
  return (
    <>
      {tool.icon && <span aria-hidden="true">{tool.icon}</span>}
      <span>{tool.label}</span>
      <bdi aria-live="polite">{tool.formatValue?.(tool.value) ?? tool.value}</bdi>
      {tool.value !== tool.neutral && <i role="img" aria-label={changed} />}
    </>
  );
}

function Action({
  label,
  path,
  disabled,
  activate,
}: {
  label: string;
  path: string;
  disabled: boolean;
  activate: () => void;
}) {
  return (
    <IconButton label={label} title={label} aria-disabled={disabled} onClick={activate}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={path} />
      </svg>
    </IconButton>
  );
}

type RangeProps = Pick<PhotoAdjustmentsProps, 'labels' | 'onValueChange'> & {
  tool: PhotoAdjustment;
};

function AdjustmentRange({ tool, labels = {}, onValueChange }: RangeProps) {
  const input = useRef<HTMLInputElement>(null);
  const { id, label, value, min, max, step = 1, neutral, formatValue } = tool;
  const change = (next: number) => onValueChange(id, next);

  function nudge(direction: number) {
    const range = input.current!;
    range.stepUp(direction);
    const next = range.valueAsNumber;
    range.valueAsNumber = value;
    change(next);
  }

  return (
    <div className="s2g-photo-range" role="group" aria-label={label}>
      <Action
        label={labels.decrease ?? 'Decrease'}
        path="M5 12h14"
        disabled={value <= min}
        activate={() => nudge(-1)}
      />
      <Slider
        ref={input}
        label={label}
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        formatValue={formatValue}
        marks={[neutral]}
        onChange={(event) => change(event.currentTarget.valueAsNumber)}
      />
      <Action
        label={labels.increase ?? 'Increase'}
        path="M5 12h14M12 5v14"
        disabled={value >= max}
        activate={() => nudge(1)}
      />
      <Action
        label={labels.reset ?? 'Reset'}
        path="M4 4v6h6M4 10a8 8 0 1 1 1.5 7"
        disabled={value === neutral}
        activate={() => change(neutral)}
      />
    </div>
  );
}

export const PhotoAdjustments = forwardRef<HTMLDivElement, PhotoAdjustmentsProps>(
  function PhotoAdjustments({ tools, labels, onValueChange, className, children, ...props }, ref) {
    const [selected, select] = useState(tools[0]?.id);
    const active = tools.find((tool) => tool.id === selected) ?? tools[0];

    return (
      <div {...props} ref={ref} className={classes('s2g-photo-adjustments', className)}>
        <div className="s2g-photo-preview">{children}</div>
        {active && (
          <>
            <SegmentedControl
              label={labels?.tools ?? 'Photo adjustments'}
              value={active.id}
              onValueChange={select}
              items={tools.map((tool) => ({
                value: tool.id,
                label: <ToolLabel tool={tool} changed={labels?.changed ?? 'Changed'} />,
              }))}
            />
            <AdjustmentRange tool={active} labels={labels} onValueChange={onValueChange} />
          </>
        )}
      </div>
    );
  },
);
