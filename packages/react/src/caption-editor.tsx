'use client';

import { forwardRef, useLayoutEffect, useRef } from 'react';
import { Button } from './button.js';
import { classes, type ControlProps } from './control.js';
import { Textarea } from './textarea.js';
import { TimecodeField, formatTimecode, type TimecodeFieldProps } from './timecode-field.js';
import { useTexts } from './language.js';

export type CaptionCue = { id: string; start: number; end: number; text: string };

export type CaptionEditorProps = Omit<ControlProps<'div'>, 'children' | 'onChange'> & {
  cues: readonly CaptionCue[];
  position: number;
  duration: number;
  frameRate: number;
  cuts?: readonly number[];
  onSeek: (frame: number) => void;
  onAdd: (start: number, end: number) => void;
  onChange: (cue: CaptionCue, field: 'start' | 'end' | 'text') => void;
  onRemove: (id: string) => void;
  labels?: Partial<
    Record<'list' | 'text' | 'empty' | 'start' | 'end' | 'remove' | 'full', string>
  > & {
    add?: (time: string) => string;
    timecode?: TimecodeFieldProps['labels'];
  };
};

export const captionEditorTexts = {
  list: 'Captions',
  text: 'Caption text',
  empty: 'Empty caption',
  start: 'Start',
  end: 'End (exclusive)',
  remove: 'Remove caption',
  add: (time: string) => 'Add at ' + time,
  full: 'No space after playhead',
};

function nextSlot(cues: readonly CaptionCue[], position: number, duration: number) {
  let start = position;
  for (const cue of cues) {
    if (cue.start > start) return { start, limit: cue.start };
    start = Math.max(start, cue.end);
  }
  return { start, limit: duration };
}

export const CaptionEditor = forwardRef<HTMLDivElement, CaptionEditorProps>(function CaptionEditor(
  {
    cues,
    position,
    duration,
    frameRate,
    cuts = [],
    onSeek,
    onAdd,
    onChange,
    onRemove,
    labels,
    className,
    ...root
  },
  ref,
) {
  const names = useTexts('CaptionEditor', captionEditorTexts, labels);
  const editor = useRef<HTMLTextAreaElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const adding = useRef(false);
  const index = cues.findIndex(({ start, end }) => start <= position && position < end);
  const current = cues[index];
  const { start, limit } = nextSlot(cues, position, duration);
  const end = Math.min(limit, start + 2 * frameRate, cuts.find((cut) => cut > start) ?? duration);

  useLayoutEffect(() => {
    if (adding.current) {
      editor.current?.focus();
      adding.current = false;
    }
    const panel = list.current;
    const row = panel?.querySelector('[aria-current="time"]');
    if (!panel || !row || panel.contains(document.activeElement)) return;
    const bounds = panel.getBoundingClientRect();
    const item = row.getBoundingClientRect();
    if (item.top < bounds.top) panel.scrollTop += item.top - bounds.top;
    if (item.bottom > bounds.bottom) panel.scrollTop += item.bottom - bounds.bottom;
  }, [current?.id, index]);

  return (
    <div
      role="group"
      aria-label={names.list}
      {...root}
      ref={ref}
      className={classes('s2g-caption-editor', className)}
    >
      <Button
        ref={add}
        aria-disabled={start >= end}
        onClick={() => {
          adding.current = true;
          onAdd(start, end);
        }}
      >
        {start < end ? names.add(formatTimecode(start, frameRate)) : names.full}
      </Button>
      <ol ref={list} role="list">
        {cues.map((cue) => (
          <li key={cue.id}>
            <button
              type="button"
              aria-current={cue === current ? 'time' : undefined}
              onClick={() => onSeek(cue.start)}
            >
              <span dir="ltr">{formatTimecode(cue.start, frameRate)}</span>
              <bdi>{cue.text.trim() || names.empty}</bdi>
            </button>
          </li>
        ))}
      </ol>
      {current && (
        <div key={current.id}>
          <label>
            {names.text}
            <Textarea
              ref={editor}
              rows={2}
              value={current.text}
              onChange={(event) =>
                onChange({ ...current, text: event.currentTarget.value }, 'text')
              }
            />
          </label>
          <div>
            <span>{names.start}</span>
            <TimecodeField
              label={names.start}
              labels={labels?.timecode}
              frameRate={frameRate}
              frame={current.start}
              minFrame={Math.max(
                cues[index - 1]?.end ?? 0,
                cuts.filter((cut) => cut <= current.start).at(-1) ?? 0,
              )}
              maxFrame={current.end - 1}
              onFrameChange={(start) => onChange({ ...current, start }, 'start')}
            />
          </div>
          <div>
            <span>{names.end}</span>
            <TimecodeField
              label={names.end}
              labels={labels?.timecode}
              frameRate={frameRate}
              frame={current.end}
              minFrame={current.start + 1}
              maxFrame={Math.min(
                cues[index + 1]?.start ?? duration,
                cuts.find((cut) => cut > current.start) ?? duration,
              )}
              onFrameChange={(end) => onChange({ ...current, end }, 'end')}
            />
          </div>
          <Button
            onClick={() => {
              add.current?.focus();
              onRemove(current.id);
            }}
          >
            {names.remove}
          </Button>
        </div>
      )}
    </div>
  );
});
