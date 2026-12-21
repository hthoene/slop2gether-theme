import { useState } from 'react';
import { Button, DateField, FormField, Switch, Tabs, TextField } from '@slop2gether/react';

const languages = [
  { language: 'English', count: 128, subject: 'June newsletter' },
  { language: 'French', count: 36, subject: 'Lettre de juin' },
  { language: 'Spanish', count: 0, subject: '' },
];

type Draft = { subject: string; date: string };

function DraftForm({
  language,
  draft,
  error,
  status,
  edit,
  save,
}: {
  language: string;
  draft: Draft;
  error: string | null;
  status: string;
  edit: (draft: Draft) => void;
  save: () => void;
}) {
  return (
    <form
      className="field-demo"
      onSubmit={(event) => {
        event.preventDefault();
        if (!error) save();
      }}
    >
      <FormField label={language + ' subject'} error={error}>
        <TextField
          placeholder="Write a draft"
          value={draft.subject}
          onChange={(event) => edit({ ...draft, subject: event.currentTarget.value })}
        />
      </FormField>
      <FormField label="Send on">
        <DateField
          name={language + '-date'}
          value={draft.date}
          onChange={(event) => edit({ ...draft, date: event.currentTarget.value })}
        />
      </FormField>
      <div className="row">
        <span role="status">{status}</span>
        <Button type="submit" variant="primary" disabled={!!error}>
          Save draft
        </Button>
      </div>
    </form>
  );
}

function useDraftTabs(french: boolean, counts: boolean) {
  const [saved, setSaved] = useState<Record<string, Draft>>({});
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});

  return languages.map(({ language, count, subject }) => {
    const initialDraft = { subject, date: '2027-06-12' };
    const draft = drafts[language] ?? initialDraft;
    const original = saved[language] ?? initialDraft;
    const error =
      draft.subject.trim().length < 3 ? 'Enter a subject of at least 3 characters.' : null;
    const dirty = draft.subject !== original.subject || draft.date !== original.date;
    const savedStatus = saved[language] ? `${language} draft saved` : 'No changes';
    return {
      value: language,
      label: language,
      count: counts ? count : null,
      disabled: language === 'French' && !french,
      disabledReason: 'Translation paused.',
      dirty,
      error,
      panel: (
        <DraftForm
          language={language}
          draft={draft}
          error={error}
          status={dirty ? 'Unsaved changes' : savedStatus}
          edit={(next) => setDrafts({ ...drafts, [language]: next })}
          save={() => setSaved({ ...saved, [language]: draft })}
        />
      ),
    };
  });
}

export function TabsDemo() {
  const [vertical, setVertical] = useState(false);
  const [manual, setManual] = useState(false);
  const [french, setFrench] = useState(false);
  const [counts, setCounts] = useState(true);
  const [locked, setLocked] = useState(false);
  const items = useDraftTabs(french, counts);

  return (
    <div className="field-demo">
      <div className="settings">
        <label>
          Vertical tabs
          <Switch
            checked={vertical}
            onChange={(event) => setVertical(event.currentTarget.checked)}
          />
        </label>
        <label>
          Wait for Enter or Space
          <Switch checked={manual} onChange={(event) => setManual(event.currentTarget.checked)} />
        </label>
        <label>
          Enable French
          <Switch checked={french} onChange={(event) => setFrench(event.currentTarget.checked)} />
        </label>
        <label>
          Show recipient counts
          <Switch checked={counts} onChange={(event) => setCounts(event.currentTarget.checked)} />
        </label>
        <label>
          Lock tab navigation
          <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
        </label>
      </div>
      <Tabs
        label="Draft language"
        aria-disabled={locked}
        orientation={vertical ? 'vertical' : 'horizontal'}
        activationMode={manual ? 'manual' : 'automatic'}
        items={items}
      />
    </div>
  );
}
