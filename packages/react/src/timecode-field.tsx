import { forwardRef, useId, useState } from 'react';
import { formatTimecode, parseTimecode } from '@slop2gether/theme/components/timecode-field.mjs';
import { classes, type ControlProps } from './control.js';
import { IconButton } from './icon-button.js';
import { TextField } from './text-field.js';

export { formatTimecode, parseTimecode };

export type TimecodeFieldProps = Omit<ControlProps<'div'>, 'children'> & {
  label: string;
  frameRate: number;
  frame: number;
  minFrame?: number;
  maxFrame: number;
  onFrameChange: (frame: number) => void;
  labels?: Partial<Record<'previous' | 'next' | 'invalid', string>>;
};

export const TimecodeField = forwardRef<HTMLDivElement, TimecodeFieldProps>(function TimecodeField(
  { label, frameRate, frame, minFrame = 0, maxFrame, onFrameChange, labels, className, ...root },
  ref,
) {
  const errorId = useId();
  const [draft, setDraft] = useState<string>();
  const [invalid, setInvalid] = useState(false);
  const first = formatTimecode(minFrame, frameRate);
  const last = formatTimecode(maxFrame, frameRate);
  const value = formatTimecode(frame, frameRate);
  if (frame < minFrame) throw new RangeError('Frame is below minFrame.');
  if (frame > maxFrame) throw new RangeError('Frame exceeds maxFrame.');

  function reset() {
    setDraft(undefined);
    setInvalid(false);
  }

  function commit(step: number, blur = false) {
    const target = draft === undefined ? frame : parseTimecode(draft, frameRate);
    if (target === null || target < minFrame || target > maxFrame) {
      if (blur) reset();
      else setInvalid(true);
      return;
    }
    reset();
    const next = Math.max(minFrame, Math.min(maxFrame, target + step));
    if (next !== frame) onFrameChange(next);
  }

  return (
    <div {...root} ref={ref} className={classes('s2g-timecode-field', className)}>
      <div dir="ltr">
        <IconButton
          label={labels?.previous ?? 'Previous frame'}
          aria-disabled={frame === minFrame}
          onClick={() => commit(-1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </IconButton>
        <TextField
          aria-label={label}
          inputMode="numeric"
          enterKeyHint="go"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          value={draft ?? value}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => {
            setDraft(event.currentTarget.value);
            setInvalid(false);
          }}
          onBlur={() => commit(0, true)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            const { key } = event;
            if (!['Enter', 'Escape', 'ArrowUp', 'ArrowDown'].includes(key)) return;
            event.preventDefault();
            if (key === 'Escape') reset();
            else commit(key === 'ArrowUp' ? 1 : key === 'ArrowDown' ? -1 : 0);
          }}
        />
        <IconButton
          label={labels?.next ?? 'Next frame'}
          aria-disabled={frame === maxFrame}
          onClick={() => commit(1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </IconButton>
      </div>
      <span role="alert" id={errorId}>
        {invalid &&
          (labels?.invalid ??
            `Use HH:MM:SS:FF from ${first} to ${last}. Frames run from 00 to ${frameRate - 1}.`)}
      </span>
    </div>
  );
});
