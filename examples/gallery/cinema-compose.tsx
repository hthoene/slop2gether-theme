import { useRef } from 'react';
import {
  AttachmentPreview,
  Button,
  FileInput,
  FormField,
  IconButton,
  RecipientField,
  recipientIssue,
  Stack,
  Textarea,
  TextField,
  Typography,
} from '@slop2gether/react';
import { mail } from './cinema-mail';

const contacts = mail.map(({ sender }) => ({
  name: sender,
  email: sender.toLowerCase().replaceAll(' ', '.') + '@booth.example',
}));

export type Outgoing = {
  id: string;
  recipients: string[];
  query: string;
  subject: string;
  body: string;
  attachments: { id: number; file: File }[];
  sent: boolean;
};

export function destination({ recipients, query }: Outgoing, names = false) {
  const addresses = recipients.map((address) => {
    const contact = contacts.find(({ email }) => email.toLowerCase() === address.toLowerCase());
    return names && contact ? contact.name : address;
  });
  if (query.trim()) addresses.push(query.trim());
  return addresses.length ? 'To ' + addresses.join(', ') : 'No recipients yet';
}

export function OutgoingRow({ item, read }: { item: Outgoing; read: () => void }) {
  return (
    <li className="cinema-draft">
      <button type="button" className="cinema-read" onClick={read}>
        <span className="cinema-summary">
          <span>{destination(item, true)}</span>
          <span>{item.subject.trim() || '(No subject)'}</span>
          <span>
            {item.attachments.length > 0 && (
              <>
                <bdi>{item.attachments[0].file.name}</bdi>
                {item.attachments.length > 1 && ` +${item.attachments.length - 1}`}
                {item.body && ' · '}
              </>
            )}
            {item.body}
          </span>
        </span>
      </button>
    </li>
  );
}

function Attachments({
  attachments,
  onChange,
}: {
  attachments: Outgoing['attachments'];
  onChange?: (next: Outgoing['attachments']) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  if (!onChange && !attachments.length) return null;

  return (
    <Stack gap="small">
      {onChange && (
        <FormField label="Attachments" hint="Files stay on this device.">
          <FileInput
            ref={picker}
            multiple
            pasteFiles
            onChange={({ currentTarget }) => {
              const nextId = (attachments.at(-1)?.id ?? 0) + 1;
              const added = Array.from(currentTarget.files ?? [], (file, i) => ({
                id: nextId + i,
                file,
              }));
              currentTarget.value = '';
              if (added.length) onChange([...attachments, ...added]);
            }}
          />
        </FormField>
      )}
      <Stack role="list" aria-label="Attachments" aria-live="polite" gap="small">
        {attachments.map(({ file, id }, index) => (
          <Stack key={id} role="listitem" direction="row" gap="small">
            <AttachmentPreview file={file} style={{ flex: 1 }} />
            {onChange && (
              <IconButton
                label={`Remove attachment ${index + 1}: ${file.name}`}
                onClick={({ currentTarget }) => {
                  const row = currentTarget.parentElement!;
                  const neighbor = row.nextElementSibling ?? row.previousElementSibling;
                  const button = neighbor?.querySelector<HTMLButtonElement>(':scope > button');
                  (button ?? picker.current)?.focus();
                  onChange(attachments.filter((item) => item.id !== id));
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </IconButton>
            )}
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

export function OutgoingMessage({
  item,
  update,
}: {
  item: Outgoing;
  update: (changes: Partial<Outgoing>) => void;
}) {
  const { recipients, query, subject, body, attachments, sent } = item;
  const address = query.trim();
  const to = address ? [...recipients, address] : recipients;
  const valid = to.length > 0 && (!address || !recipientIssue(address, recipients));
  const style = { padding: 'var(--s2g-space-4)' };

  if (sent) {
    return (
      <Stack gap="large" style={style}>
        <Typography as="h4" variant="title">
          {subject}
        </Typography>
        <Typography variant="caption">{destination(item)}</Typography>
        <Typography style={{ whiteSpace: 'pre-wrap' }}>{body}</Typography>
        <Attachments attachments={attachments} />
        <Typography variant="caption" role="status">
          Sent in this demo only.
        </Typography>
      </Stack>
    );
  }

  return (
    <Stack style={style}>
      <FormField label="To">
        <RecipientField
          contacts={contacts}
          value={recipients}
          onValueChange={(next) => update({ recipients: next })}
          query={query}
          onQueryChange={(next) => update({ query: next })}
        />
      </FormField>
      <FormField label="Subject">
        <TextField value={subject} onChange={(event) => update({ subject: event.target.value })} />
      </FormField>
      <FormField label="Message" hint="Drafts and sent mail stay here until you reset or reload.">
        <Textarea
          rows={4}
          value={body}
          onChange={(event) => update({ body: event.target.value })}
        />
      </FormField>
      <Attachments attachments={attachments} onChange={(next) => update({ attachments: next })} />
      <Button
        variant="primary"
        disabled={!valid || !subject.trim() || !body.trim()}
        onClick={() => update({ sent: true, recipients: to, query: '' })}
      >
        Send in demo
      </Button>
    </Stack>
  );
}
