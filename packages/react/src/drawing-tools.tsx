'use client';

import { forwardRef, useMemo, type ReactNode } from 'react';
import type {
  Drawing,
  DrawingShape,
  DrawingToolKind,
  DrawingToolSettings,
  DrawingToolset,
} from '@slop2gether/theme/components/drawing-surface.mjs';
import { ColorField } from './color-field.js';
import { classes, type ControlProps } from './control.js';
import { DrawingImage } from './drawing-image.js';
import { useNumbers, useTexts } from './language.js';
import { Popover } from './popover.js';
import { SegmentedControl } from './segmented-control.js';
import { Slider } from './slider.js';
import { Toolbar } from './toolbar.js';

export const drawingToolsTexts = {
  label: 'Drawing tools',
  tools: 'Tool',
  pencil: 'Pencil',
  ink: 'Ink pen',
  wash: 'Wash',
  eraser: 'Eraser',
  history: 'History',
  undo: 'Undo',
  redo: 'Redo',
  options: (tool: string) => `Color and size of ${tool}`,
  eraserOptions: 'Size of Eraser',
  colors: 'Color',
  otherColor: 'Other color',
  size: 'Size',
  opacity: 'Strength',
  shapes: 'Draw as',
  free: 'Freehand',
  line: 'Straight line',
  rectangle: 'Box',
  ellipse: 'Oval',
  shapeHint: 'Or draw freehand and hold still at the end to straighten a line, box or oval.',
  palette: {
    graphite: 'Graphite',
    ink: 'Black',
    sepia: 'Sepia',
    ochre: 'Ochre',
    brick: 'Brick',
    plum: 'Plum',
    navy: 'Navy',
    water: 'Water',
    leaf: 'Leaf',
    moss: 'Moss',
    stone: 'Stone',
    white: 'White',
  },
};

export type DrawingColor = { label: string; value: string };

const palette = {
  graphite: '#3f3c39',
  ink: '#1d1c1f',
  sepia: '#6d4527',
  ochre: '#c08a3e',
  brick: '#b0442f',
  plum: '#743c62',
  navy: '#2c4a80',
  water: '#3f8296',
  leaf: '#4f7a3a',
  moss: '#8a8a3c',
  stone: '#8d877d',
  white: '#ffffff',
} as const;

const icons: Record<DrawingToolKind | 'undo' | 'redo', ReactNode> = {
  pencil: (
    <>
      <path d="m5 19 1.2-4.6L16.6 4a1.8 1.8 0 0 1 2.6 0l.8.8a1.8 1.8 0 0 1 0 2.6L9.6 17.8z" />
      <path d="m14.4 6.2 3.4 3.4" />
    </>
  ),
  ink: (
    <>
      <path d="M12 3 7.5 11.5 10 18h4l2.5-6.5zM12 3v8M9.5 21h5" />
      <circle cx="12" cy="12.1" r="1.1" />
    </>
  ),
  wash: (
    <>
      <path d="M10.5 12.5 18.6 4a1.6 1.6 0 0 1 2.3 2.3l-8.5 8.1" />
      <path
        d={
          'M10.5 12.5a3.6 3.6 0 0 0-4.6 2.4' +
          'C5.3 17 5 18.4 3 19.2c2.6 1.4 6.9 1.3 8.7-.8a3 3 0 0 0 .7-4c-.4-.9-1-1.5-1.9-1.9'
        }
      />
    </>
  ),
  eraser: (
    <>
      <path d="m8.5 20-4.7-4.7a1.7 1.7 0 0 1 0-2.4l8.7-8.7a1.7 1.7 0 0 1 2.4 0l5 5a1.7 1.7 0 0 1 0 2.4L11.5 20z" />
      <path d="m8 8.7 7.2 7.2M8.5 20H20" />
    </>
  ),
  undo: <path d="M9 5 4 10l5 5M4 10h10a5.5 5.5 0 0 1 0 11h-3" transform="translate(0 -1)" />,
  redo: <path d="m15 5 5 5-5 5M20 10H10a5.5 5.5 0 0 0 0 11h3" transform="translate(0 -1)" />,
};

const shapePaths: Record<DrawingShape, string> = {
  free: 'M3 15c3-9 6-9 6-3s3 7 5 1 3-7 7-5',
  line: 'M4 19 20 5',
  rectangle: 'M4 6h16v12H4z',
  ellipse: 'M12 5.5c5 0 9 2.9 9 6.5s-4 6.5-9 6.5S3 15.6 3 12s4-6.5 9-6.5z',
};

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const largest: Record<DrawingToolKind, number> = { pencil: 24, ink: 32, wash: 160, eraser: 160 };

/** A short stroke with the current settings. */
function sample(tool: DrawingToolKind, settings: DrawingToolSettings): Drawing {
  const points = Array.from({ length: 25 }, (_, i) => {
    const share = i / 24;
    return [40 + share * 440, 48 - 20 * Math.sin(share * 2 * Math.PI), 0.15 + 0.7 * share];
  });
  const stroke = { tool, ...settings, points: points.flat() };
  return { width: 520, height: 96, layers: [{ id: 'sample', label: '', strokes: [stroke] }] };
}

export type DrawingToolsProps = Omit<ControlProps<'div'>, 'children' | 'onChange' | 'role'> & {
  tools: DrawingToolset;
  onToolsChange: (tools: DrawingToolset) => void;
  /** Leave out both to show the history elsewhere. */
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  orientation?: 'horizontal' | 'vertical';
  /** Reverses a horizontal bar, so the history lies under the other thumb. */
  mirrored?: boolean;
  colors?: readonly DrawingColor[];
  labels?: Partial<typeof drawingToolsTexts>;
};

type OptionsProps = Pick<DrawingToolsProps, 'tools' | 'onToolsChange'> & {
  colors: readonly DrawingColor[];
  texts: typeof drawingToolsTexts;
};

function Colors({
  colors,
  value,
  choose,
  texts,
}: Pick<OptionsProps, 'colors' | 'texts'> & {
  value: string;
  choose: (color: string) => void;
}) {
  const current = value.toLowerCase();
  return (
    <div className="s2g-drawing-colors" role="group" aria-label={texts.colors}>
      {colors.map((color) => (
        <button
          key={color.value}
          type="button"
          aria-label={color.label}
          title={color.label}
          aria-pressed={color.value.toLowerCase() === current}
          onClick={() => choose(color.value)}
        >
          <span style={{ backgroundColor: color.value }} />
        </button>
      ))}
    </div>
  );
}

function Options({ tools, onToolsChange, colors, texts }: OptionsProps) {
  const { percent, number } = useNumbers();
  const { active } = tools;
  const settings = tools.settings[active];
  const change = (next: Partial<DrawingToolSettings>) =>
    onToolsChange({
      ...tools,
      settings: { ...tools.settings, [active]: { ...settings, ...next } },
    });
  const drawing = useMemo(() => sample(active, settings), [active, settings]);
  const erasing = active === 'eraser';
  const largestSize = largest[active];
  // Small sizes need finer steps than large ones.
  const step = (size: number) => Math.round(Math.sqrt((size - 1) / (largestSize - 1)) * 100);
  const sizeAt = (position: number) => {
    const size = 1 + (largestSize - 1) * (position / 100) ** 2;
    return size < 10 ? Math.round(size * 2) / 2 : Math.round(size);
  };

  return (
    <>
      {!erasing && (
        <>
          <DrawingImage drawing={drawing} />
          <Colors
            colors={colors}
            value={settings.color}
            choose={(color) => change({ color })}
            texts={texts}
          />
        </>
      )}
      <Slider
        label={texts.size}
        value={step(settings.size)}
        formatValue={() => number(settings.size)}
        onChange={(event) => change({ size: sizeAt(event.currentTarget.valueAsNumber) })}
      />
      {!erasing && (
        <>
          <Slider
            label={texts.opacity}
            min={5}
            step={5}
            value={Math.round(settings.opacity * 100)}
            formatValue={percent}
            onChange={(event) => change({ opacity: event.currentTarget.valueAsNumber / 100 })}
          />
          <SegmentedControl
            label={texts.shapes}
            value={tools.shape}
            onValueChange={(shape) => onToolsChange({ ...tools, shape: shape as DrawingShape })}
            items={(Object.keys(shapePaths) as DrawingShape[]).map((shape) => ({
              value: shape,
              label: (
                <span title={texts[shape]} aria-label={texts[shape]} role="img">
                  <Icon>
                    <path d={shapePaths[shape]} />
                  </Icon>
                </span>
              ),
            }))}
          />
          <p>{texts.shapeHint}</p>
          <ColorField
            label={texts.otherColor}
            value={settings.color}
            onValueChange={(color) => change({ color })}
          />
        </>
      )}
    </>
  );
}

/** Four tools, their color and size and the history in one bar. Works along any screen edge. */
export const DrawingTools = forwardRef<HTMLDivElement, DrawingToolsProps>(function DrawingTools(
  {
    tools,
    onToolsChange,
    onUndo,
    onRedo,
    canUndo = false,
    canRedo = false,
    orientation = 'horizontal',
    mirrored,
    colors,
    labels,
    className,
    ...props
  },
  ref,
) {
  const texts = useTexts('DrawingTools', drawingToolsTexts, labels);
  const { active, settings } = tools;
  const current = settings[active];
  const erasing = active === 'eraser';
  const vertical = orientation === 'vertical';
  const dot = 5 + 17 * Math.sqrt(Math.min(1, current.size / largest[active]));
  const items = (['pencil', 'ink', 'wash', 'eraser'] as const).map((tool) => ({
    id: tool,
    label: texts[tool],
    icon: <Icon>{icons[tool]}</Icon>,
    iconOnly: true,
    pressed: tool === active,
    onClick: () => onToolsChange({ ...tools, active: tool }),
  }));
  const step = (id: 'undo' | 'redo', possible: boolean, onClick: () => void) => ({
    id,
    label: texts[id],
    icon: <Icon>{icons[id]}</Icon>,
    iconOnly: true,
    disabled: !possible,
    onClick,
  });
  const named = Object.entries(palette).map(([name, value]) => ({
    label: texts.palette[name as keyof typeof palette],
    value,
  }));

  return (
    <div
      role="group"
      aria-label={texts.label}
      {...props}
      ref={ref}
      className={classes('s2g-drawing-tools', className)}
      data-orientation={orientation}
      data-mirrored={(mirrored && !vertical) || undefined}
      data-s2g-popover-anchor={vertical ? undefined : ''}
      data-s2g-popover-side={vertical ? '' : undefined}
    >
      <Toolbar
        label={texts.tools}
        orientation={orientation}
        groups={[{ id: 'tools', label: texts.tools, items }]}
      />
      <Popover
        className="s2g-drawing-options"
        label={
          <span
            className="s2g-drawing-mark"
            role="img"
            aria-label={erasing ? texts.eraserOptions : texts.options(texts[active])}
          >
            <span
              style={{
                inlineSize: dot,
                blockSize: dot,
                backgroundColor: erasing ? '#fff' : current.color,
                opacity: erasing ? 1 : Math.max(0.35, current.opacity),
              }}
            />
          </span>
        }
      >
        <Options
          tools={tools}
          onToolsChange={onToolsChange}
          colors={colors ?? named}
          texts={texts}
        />
      </Popover>
      {onUndo && onRedo && (
        <Toolbar
          label={texts.history}
          orientation={orientation}
          groups={[
            {
              id: 'history',
              label: texts.history,
              items: [step('undo', canUndo, onUndo), step('redo', canRedo, onRedo)],
            },
          ]}
        />
      )}
    </div>
  );
});
