import { useState, type RefObject } from 'react';
import { Button, TextField, formatTimecode, type TimelineMarker } from '@slop2gether/react';
import { frameRate } from './editing-clips';

type MarkerEditorProps = {
  input: RefObject<HTMLInputElement | null>;
  marker?: TimelineMarker;
  position: number;
  pause: () => void;
  change: (label?: string) => void;
};

export function MarkerEditor({ input, marker, position, pause, change }: MarkerEditorProps) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const key = marker?.id ?? 'new';
  const name = drafts[key] ?? marker?.label ?? '';
  const label = name.trim();
  const canSave = !!label && label !== marker?.label;

  function commit(value?: string) {
    const next = { ...drafts };
    delete next[key];
    setDrafts(next);
    change(value);
  }

  return (
    <form
      className="cut-marker"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSave) commit(label);
      }}
    >
      <label>
        Marker name · {formatTimecode(position, frameRate)}
        <TextField
          ref={input}
          value={name}
          onFocus={pause}
          onChange={(event) => setDrafts({ ...drafts, [key]: event.target.value })}
        />
      </label>
      <Button type="submit" aria-disabled={!canSave}>
        {marker ? 'Rename marker' : 'Add marker'}
      </Button>
      <Button aria-disabled={!marker} onClick={() => commit()}>
        Remove marker
      </Button>
    </form>
  );
}
