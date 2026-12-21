import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Button, CopyButton, FormField, Notice, Select, Stack, TagInput } from '@slop2gether/react';

const roles = [
  { name: 'Viewer', hint: 'Can view projects.' },
  { name: 'Editor', hint: 'Can view and edit projects.' },
  { name: 'Admin', hint: 'Can edit projects and manage team access.' },
];

function addressError(email: string) {
  const field = document.createElement('input');
  field.type = 'email';
  field.value = email;
  if (!field.validity.valid) return 'Use a format like name@example.com.';
  if (!email.split('@')[1]?.includes('.')) return 'Add a domain ending like .com.';
  return null;
}

function duplicateError(emails: string[]) {
  const seen = new Set<string>();
  for (const email of emails) {
    const key = email.toLowerCase();
    if (seen.has(key)) return `“${email}” is listed twice. Edit or remove one copy.`;
    seen.add(key);
  }
  return null;
}

function hasAddress(emails: string[], address: string) {
  const key = address.toLowerCase();
  return emails.some((email) => email.toLowerCase() === key);
}

function useRecipients(initialEmails: string[], onChange: (emails: string[]) => void) {
  const input = useRef<HTMLInputElement>(null);
  const [emails, setEmails] = useState(initialEmails);
  const [removed, setRemoved] = useState<{ address: string; index: number } | null>(null);

  function changeEmails(next: string[]) {
    if (next.length < emails.length) {
      const index = emails.findIndex((email, i) => email !== next[i]);
      const address = emails[index];
      setRemoved(hasAddress(next, address) ? null : { address, index });
    } else if (removed && hasAddress(next, removed.address)) {
      setRemoved(null);
    }
    setEmails(next);
    onChange(next);
  }

  function undoRemoval() {
    if (!removed) return;
    const next = [...emails];
    next.splice(removed.index, 0, removed.address);
    changeEmails(next);
    input.current?.focus();
  }

  return { input, emails, changeEmails, removed, undoRemoval };
}

function useInvitations(initialEmails: string[]) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [complete, setComplete] = useState(false);

  function clearFeedback() {
    setPending(null);
    setComplete(false);
  }

  const recipients = useRecipients(initialEmails, (next) => {
    setError(duplicateError(next));
    clearFeedback();
  });
  const { input, emails } = recipients;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = input.current;
    if (!draft) return;
    const list = event.currentTarget.querySelector('.s2g-tag-input ul');
    const toggle = list?.querySelector<HTMLButtonElement>('button[aria-expanded="false"]');
    // Collapsed recipients keep their drafts but have no editor or error in the DOM.
    if (toggle) flushSync(() => toggle.click());
    const editor = list?.querySelector<HTMLInputElement>('li input');
    if (editor) {
      setPending('Finish or cancel the open edit first.');
      editor.focus();
      return;
    }
    const text = draft.value.trim();
    if (text) {
      setPending(hasAddress(emails, text) ? null : 'Add or clear the address first.');
      draft.focus();
      return;
    }
    if (emails.some(addressError)) {
      const invalid = list?.querySelector<HTMLButtonElement>('button:has([data-error])');
      (invalid ?? draft).focus();
      return;
    }
    const issue = emails.length ? duplicateError(emails) : 'Add at least one email address.';
    setError(issue);
    if (issue) draft.focus();
    else setComplete(true);
  }

  return { ...recipients, error: pending ?? error, clearFeedback, complete, submit };
}

function RecipientField({
  input,
  emails,
  changeEmails,
  error,
  clearFeedback,
}: ReturnType<typeof useInvitations>) {
  return (
    <FormField
      label="Email addresses"
      hint="Press Enter to add. Paste lists with commas, semicolons or line breaks. Select an address to edit it."
      error={error}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('button')) clearFeedback();
      }}
      onInput={clearFeedback}
      onKeyDownCapture={(event) => {
        if (event.key === 'Escape') clearFeedback();
      }}
    >
      <TagInput
        ref={input}
        editable
        tagError={addressError}
        tagCount
        unlimitedCountLabel={(count) => `${count} ${count === 1 ? 'recipient' : 'recipients'}`}
        maxVisible={3}
        moreLabel={(count) => `Show ${count} more ${count === 1 ? 'recipient' : 'recipients'}`}
        collapseLabel="Show fewer recipients"
        firstErrorLabel="Go to first invalid address"
        ignoreCase
        duplicateMessage="This address is already listed."
        pasteLines
        pasteSeparators=",;"
        pasteFeedback={({ added, duplicates }) =>
          duplicates.length
            ? `${added.length} added. Skipped duplicates: ${duplicates.join(', ')}`
            : `${added.length} added`
        }
        tagsLabel="Recipients"
        placeholder="name@example.com"
        value={emails}
        onValueChange={changeEmails}
      />
    </FormField>
  );
}

export function TeamInvitations({ initialEmails = [] }: { initialEmails?: string[] }) {
  const form = useInvitations(initialEmails);
  const [role, setRole] = useState(roles[0]);

  return (
    <form aria-label="Invite teammates" onSubmit={form.submit}>
      <Stack>
        <RecipientField {...form} />
        {form.removed && (
          <Stack direction="row" gap="small" justify="space-between">
            <span role="status">
              Removed <bdi>{form.removed.address}</bdi>
            </span>
            <Button onClick={form.undoRemoval}>Undo</Button>
          </Stack>
        )}
        <FormField label="Role for everyone" hint={role.hint}>
          <Select
            value={role.name}
            onChange={(event) => {
              setRole(roles[event.target.selectedIndex]);
              form.clearFeedback();
            }}
          >
            {roles.map(({ name }) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
        </FormField>
        <Button type="submit" variant="primary">
          Simulate invitations
        </Button>
        {form.complete && (
          <Notice role="status" label="Simulation complete">
            {form.emails.length} {form.emails.length === 1 ? 'invitation' : 'invitations'} with the{' '}
            {role.name} role. No email was sent.
          </Notice>
        )}
      </Stack>
    </form>
  );
}

export function TeamInvitationsDemo() {
  return (
    <Stack style={{ paddingBlockEnd: 'var(--s2g-space-4)' }}>
      <CopyButton
        text={'maya@example.com, lee@example.com; Alex@example.com\nsam.example.com, jo@example'}
        successMessage="List copied"
        errorMessage="Copy failed."
      >
        Copy sample list
      </CopyButton>
      <TeamInvitations initialEmails={['alex@example.com']} />
    </Stack>
  );
}
