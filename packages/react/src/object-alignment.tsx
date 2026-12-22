'use client';

import { forwardRef } from 'react';
import { classes } from './control.js';
import { Toolbar, type ToolbarProps } from './toolbar.js';
import { useTexts } from './language.js';

export const objectAlignmentTexts = {
  horizontal: 'Horizontal',
  vertical: 'Vertical',
  left: 'Align left edges',
  centerX: 'Align horizontal centers',
  right: 'Align right edges',
  spaceX: 'Distribute horizontal spacing',
  top: 'Align top edges',
  centerY: 'Align vertical centers',
  bottom: 'Align bottom edges',
  spaceY: 'Distribute vertical spacing',
};

export type AlignmentCommand = Exclude<
  keyof typeof objectAlignmentTexts,
  'horizontal' | 'vertical'
>;

export type ObjectAlignmentProps = Omit<ToolbarProps, 'groups' | 'orientation'> & {
  selectionCount: number;
  onCommand: (command: AlignmentCommand) => void;
  disabledCommands?: readonly AlignmentCommand[];
  labels?: Partial<typeof objectAlignmentTexts>;
};

const axes = {
  horizontal: ['left', 'centerX', 'right', 'spaceX'],
  vertical: ['top', 'centerY', 'bottom', 'spaceY'],
} as const;

function AlignmentIcon({ vertical, index }: { vertical: boolean; index: number }) {
  const edge = [3, 12, 21][index];
  return (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <g transform={vertical ? 'matrix(0 1 1 0 0 0)' : undefined}>
        {index === 3 ? (
          <path d="M2 4h3v16H2zM10 4h4v16h-4zM19 4h3v16h-3zM5 11h14v2H5z" />
        ) : (
          <>
            <rect x={edge - 1} y="2" width="2" height="20" />
            <rect x={edge - index * 8} y="5" width="16" height="5" rx="1" />
            <rect x={edge - index * 5} y="14" width="10" height="5" rx="1" />
          </>
        )}
      </g>
    </svg>
  );
}

export const ObjectAlignment = forwardRef<HTMLDivElement, ObjectAlignmentProps>(
  function ObjectAlignment(
    { selectionCount, onCommand, disabledCommands, labels, className, ...props },
    ref,
  ) {
    const texts = useTexts('ObjectAlignment', objectAlignmentTexts, labels);
    const groups = (['horizontal', 'vertical'] as const).map((axis) => ({
      id: axis,
      label: texts[axis],
      items: axes[axis].map((id, index) => ({
        id,
        label: texts[id],
        icon: <AlignmentIcon vertical={axis === 'vertical'} index={index} />,
        iconOnly: true,
        disabled: selectionCount < (index === 3 ? 3 : 2) || disabledCommands?.includes(id),
        onClick: () => onCommand(id),
      })),
    }));

    return (
      <Toolbar
        {...props}
        ref={ref}
        className={classes('s2g-object-alignment', className)}
        groups={groups}
      />
    );
  },
);
