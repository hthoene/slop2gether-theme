import { useRef, useState } from 'react';
import { Button, FileInput, FormField, ImageComments, Notice, Textarea } from '@slop2gether/react';
import { BassDrawing } from './bass-drawing';
import { isDescribed, knownMarks, pointById, type Point, type PointId } from './bass-loan';
import { takePhoto, type HandoverStore } from './bass-storage';

function PhotoInput({ point, store }: { point: Point; store: HandoverStore }) {
  const { state, stored, describe, update } = store;
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<'opening' | 'error'>();
  const photo = state.photos[state.checks[point.id]?.difference?.photo ?? ''];

  async function add(file: File) {
    setStatus('opening');
    try {
      const taken = await takePhoto(file);
      const id = `${point.id}-${Date.now()}`;
      update({ photos: { ...state.photos, [id]: taken } });
      describe(point.id, { photo: id });
      setStatus(undefined);
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="bass-photo">
      <div hidden>
        <FileInput
          ref={input}
          aria-label="Photo of the difference"
          accept="image/*"
          onChange={({ currentTarget }) => {
            const file = currentTarget.files?.[0];
            currentTarget.value = '';
            if (file) void add(file);
          }}
        />
      </div>
      {photo && <img {...photo} alt={`Your photo of ${point.name.toLowerCase()}`} />}
      <div>
        <Button loading={status === 'opening'} onClick={() => input.current?.click()}>
          {photo ? 'Replace photo' : 'Add photo'}
        </Button>
        {photo && (
          <Button onClick={() => describe(point.id, { photo: undefined })}>Remove photo</Button>
        )}
      </div>
      {status === 'error' ? (
        <Notice role="alert" variant="error" label="Couldn’t open this photo">
          Try a JPEG or PNG up to 50 megapixels.
        </Notice>
      ) : (
        <small>
          {stored
            ? 'Photos stay on this device.'
            : 'No room left to keep photos after a reload. Download the record before you close it.'}
        </small>
      )}
    </div>
  );
}

function Spot({ point, store }: { point: Point; store: HandoverStore }) {
  const { state, describe } = store;
  const difference = state.checks[point.id]?.difference;
  const [selected, setSelected] = useState<string | null>(null);
  const { crop } = point;
  if (!crop) return null;
  const inCrop = ({ x, y }: { x: number; y: number }) => ({
    x: (x - crop.x) / crop.width,
    y: (y - crop.y) / crop.height,
  });
  const pins = knownMarks
    .filter((mark) => mark.point === point.id)
    .map((mark) => ({ id: mark.id, label: mark.text, resolved: true, ...inCrop(mark) }));
  const { x, y, note } = difference ?? {};
  const placed = x !== undefined && y !== undefined;
  const label = note?.trim() || 'New mark';

  return (
    <div className="bass-spot">
      <strong>Where is it?</strong>
      <ImageComments
        label={`Position on ${point.name.toLowerCase()}`}
        labels={{
          place: 'Tap the spot on the drawing.',
          keys: 'Move with arrow keys. Press Enter to mark the spot.',
          pin: 'Mark',
          show: 'Show on drawing',
          list: pins.length || placed ? 'Marks' : 'No marks here yet',
          resolved: 'On record',
        }}
        pins={placed ? [...pins, { id: 'new', label, resolved: false, ...inCrop({ x, y }) }] : pins}
        selectedId={selected}
        onPinSelect={setSelected}
        onAdd={(spot) => {
          describe(point.id, {
            x: Math.round(crop.x + spot.x * crop.width),
            y: Math.round(crop.y + spot.y * crop.height),
          });
          setSelected('new');
        }}
        renderDiscussion={(id) =>
          id === 'new' ? (
            <Button
              onClick={() => {
                describe(point.id, { x: undefined, y: undefined });
                setSelected(null);
              }}
            >
              Remove mark
            </Button>
          ) : (
            <p>Already known. Add a mark only if it has changed.</p>
          )
        }
      >
        <BassDrawing crop={crop} label={`Drawing of ${point.name.toLowerCase()}`} />
      </ImageComments>
    </div>
  );
}

export function DifferenceScreen({ id, store }: { id: PointId; store: HandoverStore }) {
  const { state, describe, mark, update } = store;
  const point = pointById(id);
  const check = state.checks[id];
  const note = useRef<HTMLTextAreaElement>(null);
  const [tried, setTried] = useState(false);

  function done() {
    if (isDescribed(check)) return update({ open: undefined });
    setTried(true);
    note.current?.focus();
  }

  return (
    <div className="bass-screen">
      <p className="bass-intro">
        <strong>Last record:</strong> {point.known}
      </p>
      <div className="bass-form">
        <div>
          <FormField
            label="What is different?"
            error={tried && !isDescribed(check) ? 'Describe it or add a photo.' : undefined}
          >
            <Textarea
              ref={note}
              rows={3}
              value={check?.difference?.note ?? ''}
              onChange={(event) => describe(id, { note: event.target.value })}
            />
          </FormField>
          <PhotoInput point={point} store={store} />
        </div>
        <Spot point={point} store={store} />
      </div>
      <div className="bass-footer">
        <div>
          <Button
            onClick={() => {
              mark([id], 'same');
              update({ open: undefined });
            }}
          >
            As recorded
          </Button>
          <Button variant="primary" onClick={done}>
            Save difference
          </Button>
        </div>
      </div>
    </div>
  );
}
