import { forwardRef, useState, type ReactElement } from 'react';
import { classes, type ControlProps } from './control.js';
import { SegmentedControl } from './segmented-control.js';

type FrameProps = {
  original: ReactElement;
  edited: ReactElement;
  originalLabel?: string;
  editedLabel?: string;
  dividerLabel?: string;
  defaultPosition?: number;
  position?: number;
  onPositionChange?: (position: number) => void;
};

function percentage(value: number) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 50;
}

function Frame({
  original,
  edited,
  dividerLabel = 'Image divider',
  originalLabel,
  editedLabel,
  position,
  defaultPosition = 50,
  onPositionChange,
}: FrameProps) {
  const [localPosition, setLocalPosition] = useState(defaultPosition);
  const value = percentage(position ?? localPosition);
  const frameStyle: ControlProps<'div'>['style'] = {
    '--s2g-image-comparison-position': `${value}%`,
  };

  return (
    <div data-frame="" style={frameStyle}>
      <div data-original="">{original}</div>
      <div data-edited="">{edited}</div>
      <input
        type="range"
        aria-label={dividerLabel}
        aria-valuetext={`${originalLabel} ${value}%, ${editedLabel} ${100 - value}%`}
        value={value}
        onChange={(event) => {
          const next = event.currentTarget.valueAsNumber;
          if (position === undefined) setLocalPosition(next);
          onPositionChange?.(next);
        }}
      />
      <span data-divider="" aria-hidden="true">
        <svg viewBox="0 0 20 20">
          <path d="M7 5l-5 5 5 5 M13 5l5 5-5 5" />
        </svg>
      </span>
    </div>
  );
}

export type ImageComparisonProps = Omit<ControlProps<'div'>, 'children' | 'role'> &
  FrameProps & {
    label: string;
    viewLabel?: string;
    splitLabel?: string;
  };

export const ImageComparison = forwardRef<HTMLDivElement, ImageComparisonProps>(
  function ImageComparison(
    {
      label,
      original,
      edited,
      originalLabel = 'Original',
      splitLabel = 'Split',
      editedLabel = 'Edited',
      viewLabel = 'Comparison view',
      dividerLabel,
      defaultPosition,
      position,
      onPositionChange,
      className,
      ...props
    },
    ref,
  ) {
    return (
      <div
        {...props}
        ref={ref}
        role="group"
        aria-label={label}
        className={classes('s2g-image-comparison', className)}
      >
        <Frame
          original={original}
          edited={edited}
          originalLabel={originalLabel}
          editedLabel={editedLabel}
          dividerLabel={dividerLabel}
          position={position}
          defaultPosition={defaultPosition}
          onPositionChange={onPositionChange}
        />
        <SegmentedControl
          label={viewLabel}
          defaultValue="split"
          items={[
            { value: 'original', label: <span>{originalLabel}</span> },
            { value: 'split', label: <span>{splitLabel}</span> },
            { value: 'edited', label: <span>{editedLabel}</span> },
          ]}
        />
      </div>
    );
  },
);
