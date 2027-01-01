import { useState } from 'react';
import { Button, Checkbox, CopyButton, FormField, Switch, TagInput } from '@slop2gether/react';
import type { Example } from './gallery';

const sample = [
  'Layout',
  'color',
  '',
  'Writing accessible labels for interactive forms',
  'Forms',
  'LAYOUT',
  'Navigation',
].join('\n');

function unsavedText(draft: string, editDrafts: Record<string, string>) {
  const added = draft.trim() ? [`new tag “${draft.trim()}”`] : [];
  const edited = Object.entries(editDrafts)
    .filter(([tag, text]) => text.trim() !== tag)
    .map(([tag, text]) => `“${tag}” to “${text.trim()}”`);
  return [...added, ...edited].join(', ') || 'nothing';
}

function TagInputDemo() {
  const [tags, setTags] = useState(['Typography', 'Color', 'I', 'Spacing', 'M']);
  const [draft, setDraft] = useState('');
  const [editDrafts, setEditDrafts] = useState<Record<string, string>>({});
  const [away, setAway] = useState(false);
  const [locked, setLocked] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [submitted, setSubmitted] = useState<string[]>();
  const [ignoreCase, setIgnoreCase] = useState(true);
  return (
    <form
      className="field-demo"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(new FormData(event.currentTarget).getAll('tags').map(String));
      }}
    >
      <label className="row">
        Lock editing
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Read only
        <Switch checked={readOnly} onChange={(event) => setReadOnly(event.currentTarget.checked)} />
      </label>
      <label className="s2g-choice">
        <Checkbox
          disabled={locked || readOnly}
          checked={ignoreCase}
          onChange={(event) => setIgnoreCase(event.target.checked)}
        />
        Ignore case when checking for duplicates
      </label>
      <CopyButton text={sample} successMessage="List copied" errorMessage="Copy failed.">
        Copy sample list
      </CopyButton>
      {away ? (
        <p>This page has no tag field. Your unfinished text is waiting for you.</p>
      ) : (
        <FormField
          label="Article tags"
          hint={
            readOnly
              ? 'Only saved tags are shown. Turn off read-only mode to resume your drafts.'
              : locked
                ? 'Unlock editing to resume your drafts. Only saved tags are submitted.'
                : 'Try “spacing” to find a hidden tag. Rename tags (2–40 characters) or undo a sample paste.'
          }
        >
          <TagInput
            editable
            firstErrorLabel="Go to first error"
            tagError={(tag) => (tag.length < 2 ? 'Use at least two characters.' : null)}
            aria-disabled={locked}
            readOnly={readOnly}
            ignoreCase={ignoreCase}
            goToDuplicateLabel="Go to existing tag"
            duplicateMessage="This article already has that tag."
            pasteLines
            pasteFeedback
            undoPasteLabel="Undo paste"
            maxVisible={2}
            maxTags={7}
            tagCount
            maxLength={40}
            name="tags"
            value={tags}
            onValueChange={setTags}
            draft={draft}
            onDraftChange={setDraft}
            editDrafts={editDrafts}
            onEditDraftsChange={setEditDrafts}
            placeholder="New tag"
            tagsLabel="Article tags"
          />
        </FormField>
      )}
      <p>Not saved yet: {unsavedText(draft, editDrafts)}</p>
      <Button onClick={() => setAway(!away)}>
        {away ? 'Back to the tags' : 'Leave this page'}
      </Button>
      <Button type="submit" disabled={away}>
        Show form values
      </Button>
      {submitted && (
        <output>
          <strong>Last submission</strong>
          <br />
          {submitted.length ? submitted.map((tag) => `tags=${tag}`).join(', ') : 'No tags'}
        </output>
      )}
    </form>
  );
}

export default {
  group: 'Fields',
  render: TagInputDemo,
  icon: 'M3 3h9l9 9-9 9-9-9z M8 7a1 1 0 1 0 0 2 1 1 0 1 0 0-2',
} satisfies Example;
