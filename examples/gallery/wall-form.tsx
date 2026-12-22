import { useRef, useState, type FormEvent } from 'react';
import {
  Button,
  FormField,
  NumberField,
  SegmentedControl,
  Select,
  Stack,
  Textarea,
} from '@slop2gether/react';
import { inSharedBook, states, walls, type Entry, type Gap } from './wall-book';
import { PhoneFull } from './wall-gap';
import { readPicture } from './wall-pictures';
import type { Draft } from './wall-storage';
import type { WallStore } from './wall-store';

export function draftOf(entry?: Entry): Draft {
  if (!entry?.gap) {
    const gap = { wall: 'long', state: 'Open', note: '' } as const;
    return { gap, metres: '', width: '' };
  }
  const { metres, width, ...gap } = entry.gap;
  return { gap, metres: String(metres), width: String(width), base: entry.base };
}

function check({ gap, metres, width }: Draft) {
  const wall = walls.find(({ id }) => id === gap.wall)!;
  const at = Number(metres);
  const wide = Number(width);
  const errors: { metres?: string; width?: string } = {};
  if (!metres.trim() || !(at >= 0 && at <= wall.length)) {
    errors.metres = `Enter a distance from 0 to ${wall.length} m.`;
  }
  if (!width.trim() || !(wide > 0 && wide <= 50)) {
    errors.width = 'Enter a width up to 50 m, such as 1.5.';
  }
  const result: Gap = { ...gap, metres: Math.round(at), width: Math.round(wide * 10) / 10 };
  return { errors, result };
}

function PictureField({ gap, change }: { gap: Draft['gap']; change: (picture?: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState('');
  const { picture } = gap;

  async function read(file: File | undefined) {
    if (!file) return;
    try {
      change(await readPicture(file));
      setProblem('');
    } catch {
      setProblem(`${file.name} could not be opened as a picture.`);
    }
  }

  return (
    <div className="wall-picture-field" role="group" aria-label="Picture">
      <strong>Picture</strong>
      {picture && picture !== inSharedBook && <img src={picture} alt="Chosen picture of the gap" />}
      {picture === inSharedBook && <p className="wall-quiet">The picture is in the shared book.</p>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        aria-label="Picture file"
        onChange={(event) => {
          void read(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      <div>
        <Button onClick={() => input.current?.click()}>
          {picture ? 'Replace picture' : 'Add picture'}
        </Button>
        {picture && <Button onClick={() => change(undefined)}>Remove picture</Button>}
      </div>
      <p role="status">{problem}</p>
    </div>
  );
}

export function GapForm({
  store,
  draft,
  change,
  save,
  discard,
}: {
  store: WallStore;
  draft: Draft;
  change: (draft: Draft) => void;
  save: (gap: Gap) => boolean;
  discard: () => void;
}) {
  const [attempted, setAttempted] = useState(false);
  const [refused, setRefused] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const { errors, result } = check(draft);
  const { gap } = draft;
  const { start } = walls.find(({ id }) => id === gap.wall)!;
  const put = (changes: Partial<Draft['gap']>) => change({ ...draft, gap: { ...gap, ...changes } });

  function submit(event?: FormEvent) {
    event?.preventDefault();
    setAttempted(true);
    if (errors.metres || errors.width) {
      form.current
        ?.querySelector<HTMLElement>(`[name="${errors.metres ? 'metres' : 'width'}"]`)
        ?.focus();
      return;
    }
    setRefused(!save(result));
  }

  return (
    <form ref={form} className="wall-screen wall-form" noValidate onSubmit={submit}>
      <Stack>
        <FormField label="Wall">
          <Select
            value={gap.wall}
            onChange={({ target }) =>
              put({ wall: walls.find(({ id }) => id === target.value)!.id })
            }
          >
            {walls.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
        </FormField>
        <div className="wall-pair">
          <FormField label={`Distance from ${start}`} error={attempted ? errors.metres : undefined}>
            <NumberField
              name="metres"
              unit="m"
              min={0}
              inputMode="numeric"
              value={draft.metres}
              onChange={({ target }) => change({ ...draft, metres: target.value })}
            />
          </FormField>
          <FormField label="Width of the gap" error={attempted ? errors.width : undefined}>
            <NumberField
              name="width"
              unit="m"
              min={0}
              step={0.1}
              inputMode="decimal"
              value={draft.width}
              onChange={({ target }) => change({ ...draft, width: target.value })}
            />
          </FormField>
        </div>
        <SegmentedControl
          label="State"
          items={states.map((state) => ({ value: state, label: state }))}
          value={gap.state}
          onValueChange={(value) => put({ state: states.find((state) => state === value)! })}
        />
        <FormField label="Note">
          <Textarea
            rows={3}
            value={gap.note}
            onChange={({ target }) => put({ note: target.value })}
          />
        </FormField>
        <PictureField gap={gap} change={(picture) => put({ picture })} />
        {(refused || !store.draftsStored) && (
          <PhoneFull store={store} retry={refused ? submit : undefined}>
            {refused
              ? 'This gap could not be stored. Everything you entered is still open here.'
              : 'What you enter stays open here, but would be lost if the app closes.'}
          </PhoneFull>
        )}
      </Stack>
      <div className="wall-footer">
        <Button onClick={discard}>Discard</Button>
        <Button type="submit" variant="primary">
          Save gap
        </Button>
      </div>
    </form>
  );
}
