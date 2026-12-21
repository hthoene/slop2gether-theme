import { useRef, useState, type FormEvent } from 'react';
import { Button, FormField, Notice, Stack, Textarea, TextField } from '@slop2gether/react';

type Draft = { title: string; description: string };
type DraftFormProps = {
  initialDraft: Draft;
  onSave: (draft: Draft) => Promise<void>;
};

type Status = 'editing' | 'saving' | 'failed' | 'saved';

function useDraft({ initialDraft, onSave }: DraftFormProps) {
  const [draft, setDraft] = useState(initialDraft);
  const [status, setStatus] = useState<Status>('editing');
  const saving = status === 'saving';

  function edit(changes: Partial<Draft>) {
    setDraft({ ...draft, ...changes });
    if (status === 'saved') setStatus('editing');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || status === 'saved') return;
    setStatus('saving');
    try {
      await onSave(draft);
      setStatus('saved');
    } catch {
      setStatus('failed');
    }
  }

  return { draft, edit, submit, saving, status };
}

const messages = {
  editing: ['Unsaved draft', 'Save when you’re ready.'],
  saving: ['Saving draft…', 'Waiting for confirmation.'],
  failed: ['Couldn’t save draft', 'Connection lost. Your edits are still here.'],
  saved: ['Draft saved', 'You can keep editing this workshop.'],
};

export function DraftForm(props: DraftFormProps) {
  const { draft, edit, submit, saving, status } = useDraft(props);
  const [label, message] = messages[status];

  return (
    <form aria-label="Workshop draft" onSubmit={submit}>
      <Stack>
        <FormField label="Workshop title">
          <TextField
            required
            readOnly={saving}
            value={draft.title}
            onChange={(event) => edit({ title: event.target.value })}
          />
        </FormField>
        <FormField label="Description">
          <Textarea
            required
            rows={4}
            readOnly={saving}
            value={draft.description}
            onChange={(event) => edit({ description: event.target.value })}
          />
        </FormField>
        <Button
          type="submit"
          variant="primary"
          aria-busy={saving}
          aria-disabled={saving || status === 'saved'}
          disabled={status === 'saved'}
        >
          {status === 'failed' ? 'Retry save' : 'Save draft'}
        </Button>
        <div role="status" aria-atomic="true" style={{ margin: 0 }}>
          <Notice variant={status === 'failed' ? 'error' : 'info'} label={label}>
            {message}
          </Notice>
        </div>
      </Stack>
    </form>
  );
}

const sample = {
  title: 'Block printing',
  description: 'Carve a pattern and print your own set of postcards.',
};

export function InterruptedSaveDemo() {
  const connected = useRef(false);

  async function save() {
    await new Promise((resolve) => setTimeout(resolve, 750));
    if (!connected.current) {
      connected.current = true;
      throw new Error('Connection lost');
    }
  }

  return <DraftForm initialDraft={sample} onSave={save} />;
}
