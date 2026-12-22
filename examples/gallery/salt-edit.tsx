import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Dialog,
  FormField,
  NumberField,
  SegmentedControl,
  Textarea,
  TextField,
} from '@slop2gether/react';
import { places, type Place, type Prop } from './salt-play';

export function EditProp({
  prop,
  onSave,
  onClose,
}: {
  prop: Prop;
  onSave: (prop: Prop) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(prop);
  const set = (values: Partial<Prop>) => setDraft((current) => ({ ...current, ...values }));
  useEffect(() => dialog.current?.showModal(), []);

  return (
    <Dialog ref={dialog} aria-labelledby="salt-edit-title" onClose={onClose}>
      <form
        className="salt-edit"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(draft);
          dialog.current?.close();
        }}
      >
        <h4 id="salt-edit-title">{prop.name}</h4>
        <SegmentedControl
          label="Where it starts"
          items={places.map(({ id, label }) => ({ value: id, label }))}
          value={draft.place}
          onValueChange={(place) => set({ place: place as Place })}
        />
        <div className="salt-edit-pair">
          <FormField label="Number">
            <NumberField
              required
              min={1}
              max={99}
              value={draft.count || ''}
              onChange={(event) => set({ count: event.currentTarget.valueAsNumber || 0 })}
            />
          </FormField>
          <FormField label="Scenes">
            <TextField
              required
              value={draft.scenes}
              onChange={(event) => set({ scenes: event.currentTarget.value })}
            />
          </FormField>
        </div>
        <FormField label="Note">
          <Textarea
            rows={2}
            value={draft.note}
            onChange={(event) => set({ note: event.currentTarget.value })}
          />
        </FormField>
        <div className="salt-actions">
          <Button type="submit" variant="primary">
            Save
          </Button>
          <Button onClick={() => dialog.current?.close()}>Cancel</Button>
        </div>
      </form>
    </Dialog>
  );
}
