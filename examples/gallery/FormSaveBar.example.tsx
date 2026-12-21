import { useId, useRef, useState } from 'react';
import { Checkbox, FormField, FormSaveBar, TextField } from '@slop2gether/react';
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

function FormSaveBarDemo() {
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

export default {
  group: 'Fields',
  render: FormSaveBarDemo,
  icon: 'M3 4h14l4 4v12H3z M7 4v6h9V4 M7 20v-6h10v6',
} satisfies Example;
