import {
  Button,
  FormField,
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
          <span>{item.body}</span>
        </span>
      </button>
    </li>
  );
}

export function OutgoingMessage({
  item,
  update,
}: {
  item: Outgoing;
  update: (changes: Partial<Outgoing>) => void;
}) {
  const { recipients, query, subject, body, sent } = item;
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
