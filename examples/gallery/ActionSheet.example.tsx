import { useRef, useState } from 'react';
import { ActionSheet, IconButton, Stack, Typography } from '@slop2gether/react';
import type { Example } from './gallery';

function CommandIcon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function Recording({ name, duration }: { name: string; duration: string }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const [starred, setStarred] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [trashed, setTrashed] = useState(false);
  const status = [duration, reviewed ? 'Reviewed' : 'To review'];
  if (starred) status.push('Starred');

  return (
    <Stack direction="row" justify="space-between">
      <Stack gap="small">
        <strong>{name}</strong>
        <Typography variant="caption" role="status">
          {trashed ? 'In trash' : status.join(' · ')}
        </Typography>
      </Stack>
      <IconButton
        label={trashed ? `Restore ${name}` : `Actions for ${name}`}
        aria-haspopup={trashed ? undefined : 'dialog'}
        onClick={(event) => {
          event.currentTarget.focus();
          if (trashed) setTrashed(false);
          else sheet.current?.showModal();
        }}
      >
        {trashed ? (
          <CommandIcon path="M3 4v7h7 M3 11a9 9 0 1 1 2 7" />
        ) : (
          <svg viewBox="0 0 24 24" fill="currentColor">
            <circle cx="4" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="20" cy="12" r="2" />
          </svg>
        )}
      </IconButton>
      <ActionSheet
        ref={sheet}
        heading={name}
        items={[
          {
            value: 'star',
            label: starred ? 'Remove star' : 'Add star',
            icon: (
              <CommandIcon path="M12 2l3 6.5 7 .9-5.2 5 1.4 7L12 18l-6.2 3.4 1.4-7-5.2-5 7-.9Z" />
            ),
          },
          {
            value: 'review',
            label: reviewed ? 'Mark for review' : 'Mark as reviewed',
            icon: <CommandIcon path="M3 12l6 6L21 6" />,
          },
          {
            value: 'trash',
            label: 'Move to trash',
            variant: 'destructive',
            icon: <CommandIcon path="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />,
          },
        ]}
        onAction={(action) => {
          if (action === 'star') setStarred(!starred);
          if (action === 'review') setReviewed(!reviewed);
          if (action === 'trash') setTrashed(true);
        }}
      />
    </Stack>
  );
}

function Recordings() {
  return (
    <Stack style={{ maxWidth: '26rem' }}>
      <Typography as="h4" variant="heading">
        Harbour recordings
      </Typography>
      <Recording name="Ferry bell" duration="00:26" />
      <Recording name="Tide under pier" duration="02:14" />
    </Stack>
  );
}

export default {
  group: 'Actions',
  render: Recordings,
  icon: 'M3 4h18v16H3z M3 9h18 M8 13h8 M8 16h8',
} satisfies Example;
