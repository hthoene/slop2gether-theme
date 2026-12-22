import { useId, useRef, useState } from 'react';
import { Button, Dialog, TextField, formatLapTime } from '@slop2gether/react';

function parseTarget(text: string) {
  const match = /^(?:(\d+):([0-5]\d)|(\d+))(?:[.,](\d{1,2}))?$/.exec(text.trim());
  if (!match) return;
  const [, minutes, seconds, totalSeconds, fraction = ''] = match;
  const whole = totalSeconds ? Number(totalSeconds) : Number(minutes) * 60 + Number(seconds);
  const ms = whole * 1000 + Number(fraction.padEnd(3, '0'));
  if (Number.isSafeInteger(ms) && ms > 0) return ms;
}

type LapTargetProps = {
  targetMs?: number;
  onChange: (value: number | undefined) => void;
};

export function LapTarget({ targetMs, onChange }: LapTargetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const title = useId();
  const hint = useId();
  const [draft, setDraft] = useState(targetMs ? String(targetMs / 1000) : '');
  const [invalid, setInvalid] = useState(false);

  function apply(value: number | undefined) {
    onChange(value);
    setInvalid(false);
    dialog.current?.close();
  }

  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {targetMs ? `Edit lap target · ${formatLapTime(targetMs)}` : 'Set lap target'}
      </Button>
      <Dialog ref={dialog} aria-labelledby={title}>
        <form
          className="s2g-dialog-form"
          onSubmit={(event) => {
            event.preventDefault();
            const value = parseTarget(draft);
            if (value) apply(value);
            else {
              setInvalid(true);
              input.current?.focus();
            }
          }}
        >
          <h3 id={title} className="s2g-dialog-title">
            Lap target
          </h3>
          <label className="s2g-dialog-field">
            Time per lap
            <TextField
              ref={input}
              value={draft}
              inputMode="decimal"
              aria-invalid={invalid}
              aria-describedby={hint}
              onChange={(event) => {
                setDraft(event.target.value);
                setInvalid(false);
              }}
            />
          </label>
          <p id={hint} role="status" className="s2g-dialog-description">
            {invalid
              ? 'Enter a positive time with up to two decimal places, like 82.50 or 1:22.50.'
              : 'Enter seconds (82.50) or minutes and seconds (1:22.50).'}
          </p>
          <div className="s2g-dialog-actions">
            {targetMs && <Button onClick={() => apply(undefined)}>Remove</Button>}
            <Button onClick={() => dialog.current?.requestClose()}>Cancel</Button>
            <Button type="submit" variant="primary">
              Save
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
