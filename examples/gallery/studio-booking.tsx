import { useId, useLayoutEffect, useRef, useState } from 'react';
import {
  Button,
  DateField,
  Dialog,
  FormField,
  Notice,
  ResponsiveGrid,
  Select,
  Stack,
  Textarea,
  TextField,
  TimeRangeField,
} from '@slop2gether/react';
import { getDateLimits } from '@slop2gether/theme/components/date-field.mjs';
import { roomConflict, type Booking } from './jetty-radio';

type BookingEditorProps = {
  bookings: Booking[];
  initial: Booking;
  saved?: Booking;
  onClose: (draft: Booking) => void;
  onDiscard: () => void;
  onSave: (booking: Booking) => void;
  onRemove: () => void;
};

export function BookingEditor({
  bookings,
  initial,
  saved,
  onClose,
  onDiscard,
  onSave,
  onRemove,
}: BookingEditorProps) {
  const [draft, setDraft] = useState(initial);
  const editor = useRef<HTMLDialogElement>(null);
  const confirmation = useRef<HTMLDialogElement>(null);
  const time = useRef<HTMLFieldSetElement>(null);
  const conflict = roomConflict(draft, bookings);
  const conflictId = useId();
  const titleId = useId();
  const confirmId = useId();

  useLayoutEffect(() => {
    editor.current?.showModal();
  }, []);

  function update(fields: Partial<Booking>) {
    setDraft((current) => ({ ...current, ...fields }));
  }

  return (
    <>
      <Dialog ref={editor} aria-labelledby={titleId} onClose={() => onClose(draft)} stickyActions>
        <form
          className="s2g-dialog-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (conflict) return;
            editor.current?.close();
            onSave({
              ...draft,
              title: draft.title.trim(),
              start: draft.start.slice(0, 5),
              end: draft.end.slice(0, 5),
            });
          }}
        >
          <h2 className="s2g-dialog-title" id={titleId}>
            {saved ? 'Edit booking' : 'New booking'}
          </h2>
          <div className="s2g-dialog-body">
            <FormField
              label="Programme"
              error={draft.title && !draft.title.trim() ? 'Enter a programme name.' : undefined}
            >
              <TextField
                required
                pattern=".*\S.*"
                value={draft.title}
                onChange={(event) => update({ title: event.currentTarget.value })}
              />
            </FormField>
            <ResponsiveGrid style={{ '--s2g-grid-min-width': '10rem' }}>
              <FormField label="Date" error={getDateLimits({}).error(draft.date)}>
                <DateField
                  required
                  lang="en-GB"
                  value={draft.date}
                  onChange={(event) => update({ date: event.currentTarget.value })}
                />
              </FormField>
              <FormField label="Room">
                <Select
                  value={draft.room}
                  onChange={(event) => update({ room: event.currentTarget.value })}
                >
                  <option>Studio A</option>
                  <option>Booth B</option>
                </Select>
              </FormField>
            </ResponsiveGrid>
            <TimeRangeField
              ref={time}
              tabIndex={-1}
              aria-invalid={conflict ? true : undefined}
              aria-describedby={conflict ? conflictId : undefined}
              required
              legend="Studio time"
              duration
              min="00:00"
              minMinutes={1}
              value={{ start: draft.start, end: draft.end }}
              onValueChange={update}
            />
            {conflict && (
              <BookingConflict
                id={conflictId}
                {...conflict}
                onChoose={(range) => {
                  update(range);
                  requestAnimationFrame(() => time.current?.focus());
                }}
              />
            )}
            <FormField label="Production notes">
              <Textarea
                rows={2}
                value={draft.notes}
                onChange={(event) => update({ notes: event.currentTarget.value })}
              />
            </FormField>
          </div>
          <div className="s2g-dialog-actions">
            {saved && (
              <Button
                style={{ marginInlineEnd: 'auto' }}
                aria-haspopup="dialog"
                onClick={() => confirmation.current?.showModal()}
              >
                Remove
              </Button>
            )}
            <Button
              onClick={() => {
                editor.current?.close();
                onDiscard();
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!!conflict}>
              Save
            </Button>
          </div>
        </form>
      </Dialog>
      {saved && (
        <Dialog ref={confirmation} aria-labelledby={confirmId}>
          <h2 className="s2g-dialog-title" id={confirmId}>
            Remove {saved.title}?
          </h2>
          <p className="s2g-dialog-description">
            This clears the {saved.start}–{saved.end} booking in {saved.room} on {saved.date} and
            any unsaved edits. You cannot undo this.
          </p>
          <div className="s2g-dialog-actions">
            <Button onClick={() => confirmation.current?.close()}>Keep booking</Button>
            <Button
              variant="destructive"
              onClick={() => {
                confirmation.current?.close();
                editor.current?.close();
                onRemove();
              }}
            >
              Remove booking
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}

type TimeRange = Pick<Booking, 'start' | 'end'>;

type BookingConflictProps = {
  id: string;
  conflicts: Booking[];
  alternatives: TimeRange[];
  onChoose: (range: TimeRange) => void;
};

function BookingConflict({ id, conflicts, alternatives, onChoose }: BookingConflictProps) {
  return (
    <Notice id={id} role="alert" variant="warning" label={`${conflicts[0].room} is booked`}>
      <Stack gap="small">
        <div>
          {conflicts.map((item) => (
            <div key={item.id}>
              <bdi dir="ltr">
                {item.start}–{item.end}
              </bdi>{' '}
              <bdi>{item.title}</bdi>
            </div>
          ))}
        </div>
        {alternatives.length ? (
          <Stack direction="row" gap="small">
            Free times
            <Stack direction="row" gap="small">
              {alternatives.map((range) => (
                <Button key={range.start} dir="ltr" onClick={() => onChoose(range)}>
                  {range.start}–{range.end}
                </Button>
              ))}
            </Stack>
          </Stack>
        ) : (
          <span>No free slot this long. Try another room or date.</span>
        )}
      </Stack>
    </Notice>
  );
}
