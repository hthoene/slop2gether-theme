import { useRef, useState, type FormEvent } from 'react';
import { Button, CopyButton, FormField, Notice, Select, Stack, TagInput } from '@slop2gether/react';

const roles = [
  { name: 'Viewer', hint: 'Can view projects.' },
  { name: 'Editor', hint: 'Can view and edit projects.' },
  { name: 'Admin', hint: 'Can edit projects and manage team access.' },
];

function addressError(emails: string[]) {
  const field = document.createElement('input');
  field.type = 'email';
  const seen = new Set<string>();
  for (const email of emails) {
    field.value = email;
    if (!field.validity.valid || !email.split('@')[1]?.includes('.')) {
      return `Select “${email}” to correct it. Use a format like name@example.com.`;
    }
    const key = email.toLowerCase();
    if (seen.has(key)) return `“${email}” is listed twice. Edit or remove one copy.`;
    seen.add(key);
  }
  return null;
}

function useInvitations(initialEmails: string[]) {
  const input = useRef<HTMLInputElement>(null);
  const [emails, setEmails] = useState(initialEmails);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [complete, setComplete] = useState(false);

  function clearFeedback() {
    setPending(null);
    setComplete(false);
  }

  function changeEmails(next: string[]) {
    setEmails(next);
    setError(addressError(next));
    clearFeedback();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = input.current;
    if (!draft) return;
    const editor = event.currentTarget.querySelector<HTMLInputElement>('li input');
    if (editor) {
      setPending('Finish or cancel the open edit first.');
      editor.focus();
      return;
    }
    const text = draft.value.trim().toLowerCase();
    if (text) {
      const duplicate = emails.some((email) => email.toLowerCase() === text);
      setPending(duplicate ? null : 'Add or clear the address first.');
      draft.focus();
      return;
    }
    const issue = emails.length ? addressError(emails) : 'Add at least one email address.';
    setError(issue);
    if (issue) draft.focus();
    else setComplete(true);
  }

  return { input, emails, changeEmails, error: pending ?? error, clearFeedback, complete, submit };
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
        text={'maya@example.com, sam@example.com; Alex@example.com\njo@example.com'}
        successMessage="List copied"
        errorMessage="Copy failed."
      >
        Copy sample list
      </CopyButton>
      <TeamInvitations initialEmails={['alex@example.com']} />
    </Stack>
  );
}
