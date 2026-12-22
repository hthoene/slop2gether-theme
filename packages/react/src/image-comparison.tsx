'use client';

import { forwardRef, useState, type ReactElement } from 'react';
import { classes, type ControlProps } from './control.js';
import { SegmentedControl } from './segmented-control.js';
import { useNumbers, useTexts } from './language.js';

export const imageComparisonTexts = {
  dividerLabel: 'Image divider',
  originalLabel: 'Original',
  splitLabel: 'Split',
  editedLabel: 'Edited',
  viewLabel: 'Comparison view',
};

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
  dividerLabel,
  originalLabel,
  editedLabel,
  position,
  defaultPosition = 50,
  onPositionChange,
}: FrameProps) {
  const texts = useTexts('ImageComparison', imageComparisonTexts, { dividerLabel });
  const [localPosition, setLocalPosition] = useState(defaultPosition);
  const { percent } = useNumbers();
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
        aria-label={texts.dividerLabel}
        aria-valuetext={`${originalLabel} ${percent(value)}, ${editedLabel} ${percent(100 - value)}`}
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
      originalLabel,
      splitLabel,
      editedLabel,
      viewLabel,
      dividerLabel,
      defaultPosition,
      position,
      onPositionChange,
      className,
      ...props
    },
    ref,
  ) {
    const texts = useTexts('ImageComparison', imageComparisonTexts, {
      originalLabel,
      splitLabel,
      editedLabel,
      viewLabel,
    });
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
          originalLabel={texts.originalLabel}
          editedLabel={texts.editedLabel}
          dividerLabel={dividerLabel}
          position={position}
          defaultPosition={defaultPosition}
          onPositionChange={onPositionChange}
        />
        <SegmentedControl
          label={texts.viewLabel}
          defaultValue="split"
          items={[
            { value: 'original', label: <span>{texts.originalLabel}</span> },
            { value: 'split', label: <span>{texts.splitLabel}</span> },
            { value: 'edited', label: <span>{texts.editedLabel}</span> },
          ]}
        />
      </div>
    );
  },
);
