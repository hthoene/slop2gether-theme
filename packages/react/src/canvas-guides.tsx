'use client';

import { useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { AffixField } from './affix-field.js';
import { Button } from './button.js';
import { useTexts } from './language.js';

export const canvasGuidesTexts = {
  horizontal: 'horizontal guide',
  vertical: 'vertical guide',
  add: 'Add',
  addGuide: (add: string, guide: string) => `${add} ${guide}`,
  remove: 'Remove',
  removeGuide: (remove: string, guide: string, position: number) =>
    `${remove} ${guide} (${position} px)`,
  position: (guide: string, axis: string) => `${guide} (${axis}, px)`,
};

export type CanvasGuide = { orientation: 'horizontal' | 'vertical'; position: number };

export type CanvasGuides = {
  value: readonly CanvasGuide[];
  onChange: (guides: CanvasGuide[]) => void;
  labels?: {
    horizontal?: string;
    vertical?: string;
    add?: string;
    remove?: string;
  };
};

type Size = { width: number; height: number };
type Canvas = {
  viewport: RefObject<HTMLDivElement | null>;
  view: { x: number; y: number; scale: number };
  bounds: Size;
};
type Axis = { origin: number; length: number; limit: number; scale: number };
type Orientation = CanvasGuide['orientation'];

function axes({ view: { x, y, scale }, bounds }: Canvas, size: Size) {
  function axis(length: number, limit: number, offset: number): Axis {
    return { origin: (length - limit * scale) / 2 + offset, length, limit, scale };
  }
  return {
    vertical: axis(bounds.width, size.width, x),
    horizontal: axis(bounds.height, size.height, y),
  };
}

function ticks({ origin, length, scale }: Axis, top: boolean) {
  const minimum = 52 / scale;
  const unit = 10 ** Math.floor(Math.log10(minimum));
  const step = [1, 2, 5, 10].find((n) => n * unit >= minimum)! * unit;
  const spacing = (step * scale) / 5;
  const marks = [];
  for (let i = Math.ceil(-origin / spacing); origin + i * spacing < length; i++) {
    const offset = origin + i * spacing;
    marks.push(
      <span key={i} style={top ? { left: offset } : { top: offset }}>
        {i % 5 === 0 && <span>{(i / 5) * step}</span>}
      </span>,
    );
  }
  return marks;
}

function clamp(position: number, axis: Axis) {
  return Math.max(0, Math.min(Math.floor(axis.limit), Math.round(position)));
}

type Drag = {
  pointer: number;
  index: number;
  start: number;
  offset: number;
};

function useGuideDrag(canvas: Canvas, size: Size, guides?: CanvasGuides) {
  const drag = useRef<Drag | null>(null);
  const [preview, setPreview] = useState<CanvasGuide | null>(null);
  const [active, setActive] = useState<number>();
  const rulers = axes(canvas, size);
  const values = guides?.value ?? [];
  const visible = [...values];
  if (preview && drag.current) visible[drag.current.index] = preview;

  function commit(index: number, guide?: CanvasGuide) {
    const next = [...values];
    if (guide) next[index] = guide;
    else next.splice(index, 1);
    guides?.onChange(next);
  }

  function cancel() {
    drag.current = null;
    setPreview(null);
  }

  function add(orientation: Orientation) {
    const axis = rulers[orientation];
    const position = clamp((axis.length / 2 - axis.origin) / axis.scale, axis);
    commit(values.length, { orientation, position });
    setActive(values.length);
  }

  const gesture = { drag, preview, setPreview, cancel };
  return { canvas, values, visible, rulers, commit, add, active, setActive, gesture };
}

type Editor = ReturnType<typeof useGuideDrag>;

function handlers(editor: Editor, orientation: Orientation, index = editor.values.length) {
  const { canvas, values, rulers, setActive, commit, add } = editor;
  const { drag, preview, setPreview, cancel } = editor.gesture;
  const axis = rulers[orientation];
  function coordinate(event: PointerEvent) {
    const rect = canvas.viewport.current!.getBoundingClientRect();
    return orientation === 'horizontal' ? event.clientY - rect.top : event.clientX - rect.left;
  }
  function position(event: PointerEvent) {
    const current = drag.current;
    if (!current || current.pointer !== event.pointerId) return;
    const pixel = coordinate(event);
    if (Math.abs(pixel - current.start) < 3 && !preview) return;
    return {
      orientation,
      position: clamp((pixel - axis.origin - current.offset) / axis.scale, axis),
    };
  }
  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary) return;
      event.stopPropagation();
      if (event.button !== 0 || drag.current) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      const start = coordinate(event);
      const offset = values[index] ? start - axis.origin - values[index].position * axis.scale : 0;
      drag.current = { pointer: event.pointerId, index, start, offset };
      setActive(index);
    },
    onPointerMove(event: PointerEvent) {
      const guide = position(event);
      if (guide) setPreview(guide);
    },
    onPointerUp(event: PointerEvent) {
      if (drag.current?.pointer !== event.pointerId) return;
      const guide = position(event);
      if (guide) commit(index, guide);
      else if (!values[index]) add(orientation);
      cancel();
    },
    onLostPointerCapture(event: PointerEvent) {
      if (event.pointerId === drag.current?.pointer) cancel();
    },
  };
}

function guideLines(editor: Editor) {
  const { visible, rulers, active } = editor;
  return visible.map(({ orientation, position }, index) => {
    const axis = rulers[orientation];
    const pixel = axis.origin + position * axis.scale;
    return (
      <div
        key={index}
        aria-hidden="true"
        data-guide={orientation}
        data-active={index === active || undefined}
        style={orientation === 'horizontal' ? { top: pixel } : { left: pixel }}
        {...handlers(editor, orientation, index)}
      />
    );
  });
}

function guideRulers(
  editor: Editor,
  top: RefObject<HTMLButtonElement | null>,
  titleFor: (orientation: Orientation) => string,
  focusNew: { current: boolean },
) {
  const { rulers, add } = editor;
  function ruler(direction: Orientation) {
    const horizontal = direction === 'horizontal';
    const title = titleFor(direction);
    return (
      <button
        key={direction}
        ref={horizontal ? top : undefined}
        type="button"
        data-ruler={direction}
        title={title}
        aria-label={title}
        {...handlers(editor, direction)}
        onClick={(event) => {
          if (event.detail) return;
          focusNew.current = true;
          add(direction);
        }}
      >
        {ticks(horizontal ? rulers.vertical : rulers.horizontal, horizontal)}
      </button>
    );
  }

  return (
    <div className="s2g-canvas-rulers">
      <span aria-hidden="true">px</span>
      {ruler('horizontal')}
      {ruler('vertical')}
    </div>
  );
}

export function useCanvasGuides(guides: CanvasGuides | undefined, canvas: Canvas, size: Size) {
  const editor = useGuideDrag(canvas, size, guides);
  const { visible, rulers, commit, active, setActive } = editor;
  const fields = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLButtonElement>(null);
  const focusNew = useRef(false);
  useLayoutEffect(() => {
    if (focusNew.current)
      fields.current?.querySelector<HTMLInputElement>(':scope > div:last-child input')?.focus();
    focusNew.current = false;
  }, [guides?.value]);
  const labels = useTexts('CanvasGuides', canvasGuidesTexts, guides?.labels);
  if (!guides) return;
  const { value } = guides;
  const title = (direction: Orientation) => labels.addGuide(labels.add, labels[direction]);

  function remove(index: number) {
    const inputs = fields.current!.querySelectorAll('input');
    const next = Math.min(index, value.length - 2);
    (inputs[next] ?? top.current)?.focus();
    commit(index);
    setActive(next);
  }

  return {
    rulers: guideRulers(editor, top, title, focusNew),
    lines: guideLines(editor),
    fields: (
      <div ref={fields} className="s2g-canvas-guide-fields">
        {visible.map(({ orientation, position }, index) => (
          <GuideField
            key={index}
            orientation={orientation}
            labels={labels}
            max={Math.floor(rulers[orientation].limit)}
            position={position}
            active={index === active}
            onFocus={() => setActive(index)}
            onChange={(position) => commit(index, { orientation, position })}
            onRemove={() => remove(index)}
          />
        ))}
      </div>
    ),
  };
}

function GuideField(props: {
  orientation: Orientation;
  labels: typeof canvasGuidesTexts;
  max: number;
  position: number;
  active: boolean;
  onFocus: () => void;
  onChange: (position: number) => void;
  onRemove: () => void;
}) {
  const [draft, setDraft] = useState<string>();
  const { labels, orientation, position } = props;
  const axis = orientation === 'horizontal' ? 'Y' : 'X';
  const title = labels.removeGuide(labels.remove, labels[orientation], position);
  return (
    <div data-active={props.active || undefined} onFocus={props.onFocus}>
      <AffixField
        prefixText={axis}
        suffixText="px"
        type="number"
        aria-label={labels.position(labels[orientation], axis)}
        min={0}
        max={props.max}
        value={draft ?? position}
        onBlur={() => setDraft(undefined)}
        onChange={({ currentTarget: field }) => {
          const valid = field.validity.valid && field.value !== '';
          setDraft(valid ? undefined : field.value);
          if (valid) props.onChange(field.valueAsNumber);
        }}
      />
      <Button title={title} aria-label={title} onClick={props.onRemove}>
        <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor">
          <path d="M4 4l8 8m0-8-8 8" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </Button>
    </div>
  );
}
