import { useRef, useState } from 'react';
import { Checkbox, FormField, FormSaveBar, TextField } from '@slop2gether/react';
import type { Example } from './gallery';

const initialEvent = { name: 'Summer concert', venue: 'Riverside Park' };

function useEventDraft() {
  const [saved, setSaved] = useState(initialEvent);
  const [draft, setDraft] = useState(saved);
  const [failNext, setFailNext] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstField = useRef<HTMLInputElement>(null);
  const dirty = saved.name !== draft.name || saved.venue !== draft.venue;

  function edit(next: typeof draft) {
    setDraft(next);
    setError(null);
  }

  async function save() {
    if (!dirty || saving) return;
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
    failNext,
    setFailNext,
    bar: { dirty, saving, error, onDiscard },
  };
}

function FormSaveBarDemo() {
  const { draft, edit, save, firstField, failNext, setFailNext, bar } = useEventDraft();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
    >
      <div className="s2g-form-save-fields">
        <FormField label="Event name">
          <TextField
            ref={firstField}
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
            checked={failNext}
            disabled={bar.saving}
            onChange={(event) => setFailNext(event.target.checked)}
          />
          Fail next save
        </label>
      </div>
      <FormSaveBar {...bar} />
    </form>
  );
}

export default {
  group: 'Fields',
  render: FormSaveBarDemo,
  icon: 'M3 4h14l4 4v12H3z M7 4v6h9V4 M7 20v-6h10v6',
} satisfies Example;
