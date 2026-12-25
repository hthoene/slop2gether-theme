import { useId, useRef, useState } from 'react';
import {
  Button,
  Checkbox,
  Divider,
  FormField,
  FormSaveBar,
  NumberField,
  Select,
  SettingRow,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@slop2gether/react';
import type { Example } from './gallery';

const initialEvent = { name: 'Summer concert', venue: 'Riverside Park' };

function useEventDraft() {
  const [saved, setSaved] = useState(initialEvent);
  const [draft, setDraft] = useState(saved);
  const [offline, setOffline] = useState(false);
  const [locked, setLocked] = useState(false);
  const [failNext, setFailNext] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string>();
  const firstField = useRef<HTMLInputElement>(null);
  const saveDisabledReason = offline ? 'Connection lost. Reconnect to save.' : undefined;
  const dirty = saved.name !== draft.name || saved.venue !== draft.venue;

  function edit(next: typeof draft) {
    setDraft(next);
    if (next.name) setNameError(undefined);
    setError(null);
  }

  async function save() {
    if (!dirty || saving || locked || saveDisabledReason) return;
    if (document.activeElement instanceof HTMLButtonElement) firstField.current?.focus();
    setSaving(true);
    setError(null);
    await new Promise((resolve) => setTimeout(resolve, 750));
    setSaving(false);
    if (failNext) {
      setFailNext(false);
      setError('Save failed. Edits kept.');
    } else {
      setSaved(draft);
    }
  }

  function onDiscard() {
    edit(saved);
    setFailNext(false);
    firstField.current?.focus();
  }

  return {
    draft,
    edit,
    save,
    firstField,
    nameError,
    setNameError,
    offline,
    setOffline,
    locked,
    setLocked,
    failNext,
    setFailNext,
    bar: { dirty, saving, error, saveDisabledReason, onDiscard },
  };
}

function EventForm() {
  const formId = useId();
  const {
    draft,
    edit,
    save,
    firstField,
    nameError,
    setNameError,
    offline,
    setOffline,
    locked,
    setLocked,
    failNext,
    setFailNext,
    bar,
  } = useEventDraft();

  return (
    <>
      <form
        id={formId}
        className="s2g-form-save-fields"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <FormField label="Event name (required)" error={nameError}>
          <TextField
            ref={firstField}
            required
            onInvalid={(event) => {
              event.preventDefault();
              setNameError('Enter an event name.');
              event.currentTarget.focus();
            }}
            value={draft.name}
            readOnly={bar.saving}
            onChange={(event) => edit({ ...draft, name: event.target.value })}
          />
        </FormField>
        <FormField label="Venue">
          <TextField
            value={draft.venue}
            readOnly={bar.saving}
            onChange={(event) => edit({ ...draft, venue: event.target.value })}
          />
        </FormField>
        <label className="s2g-choice">
          <Checkbox
            checked={offline}
            disabled={bar.saving}
            onChange={(event) => setOffline(event.target.checked)}
          />
          Simulate connection loss
        </label>
        <label className="s2g-choice">
          <Checkbox
            checked={failNext}
            disabled={bar.saving}
            onChange={(event) => setFailNext(event.target.checked)}
          />
          Fail next save
        </label>
        <label className="s2g-choice">
          <Checkbox
            checked={locked}
            disabled={bar.saving}
            onChange={(event) => setLocked(event.target.checked)}
          />
          Lock Save and Discard
        </label>
      </form>
      <FormSaveBar {...bar} form={formId} aria-disabled={locked || undefined} />
    </>
  );
}

const initialRules = { perOrder: '4', hold: '30 minutes', waitingList: true };

type Rules = typeof initialRules;

function describeChanges(changes: number, invalid: boolean) {
  if (!changes) return '';
  const summary = changes === 1 ? '1 change' : `${changes} changes`;
  return invalid ? `${summary}, 1 needs correction` : summary;
}

/** Settings without a surrounding form. The bar calls `onSave` instead of submitting. */
function TicketRules() {
  const [saved, setSaved] = useState(initialRules);
  const [draft, setDraft] = useState(saved);
  const headingId = useId();
  const perOrder = useRef<HTMLInputElement>(null);
  const invalid = !(Number(draft.perOrder) >= 1 && Number(draft.perOrder) <= 10);
  const changed = (Object.keys(saved) as (keyof Rules)[]).filter(
    (key) => draft[key] !== saved[key],
  );

  function edit(changes: Partial<Rules>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  function statusOf(key: 'perOrder' | 'hold') {
    if (!changed.includes(key)) return '';
    return (
      <>
        was {saved[key]} · <Button onClick={() => edit({ [key]: saved[key] })}>Undo</Button>
      </>
    );
  }

  return (
    <Stack role="group" aria-labelledby={headingId}>
      <Typography as="h3" variant="title" id={headingId}>
        Ticket rules
      </Typography>
      <SettingRow
        label="Tickets per order"
        style={{ '--s2g-setting-control-max-width': '12rem' }}
        description="Applies to every ticket type."
        status={statusOf('perOrder')}
        error={invalid ? 'Choose between 1 and 10 tickets.' : ''}
      >
        <NumberField
          ref={perOrder}
          min={1}
          max={10}
          value={draft.perOrder}
          onChange={(event) => edit({ perOrder: event.target.value })}
        />
      </SettingRow>
      <Divider />
      <SettingRow
        label="Hold unpaid orders"
        description="Then the tickets go back on sale."
        status={statusOf('hold')}
      >
        <Select value={draft.hold} onChange={(event) => edit({ hold: event.target.value })}>
          <option>15 minutes</option>
          <option>30 minutes</option>
          <option>1 hour</option>
        </Select>
      </SettingRow>
      <Divider />
      <SettingRow label="Waiting list" description="Opens when the event sells out.">
        <Switch
          checked={draft.waitingList}
          onChange={(event) => edit({ waitingList: event.target.checked })}
        />
      </SettingRow>
      <FormSaveBar
        dirty={changed.length > 0}
        note={describeChanges(changed.length, invalid)}
        onSave={() => {
          if (invalid) perOrder.current?.focus();
          else setSaved(draft);
        }}
        onDiscard={() => setDraft(saved)}
      />
    </Stack>
  );
}

function FormSaveBarDemo() {
  return (
    <Stack gap="large">
      <div>
        <EventForm />
      </div>
      <TicketRules />
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: FormSaveBarDemo,
  icon: 'M3 4h14l4 4v12H3z M7 4v6h9V4 M7 20v-6h10v6',
} satisfies Example;
