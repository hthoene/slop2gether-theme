import { useState } from 'react';
import { Button, PageHeader } from '@slop2gether/react';
import type { Example } from './gallery';

const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });

function PageHeaderDemo() {
  const [month, setMonth] = useState(10);
  const [hasVenue, setHasVenue] = useState(true);

  return (
    <PageHeader
      heading="Community workshop schedule"
      headingAs="h3"
      style={{ '--s2g-action-menu-width': '17rem' }}
      description={
        <span aria-live="polite">
          {monthLabel.format(new Date(2026, month, 1))} ·{' '}
          {hasVenue ? 'Riverside Arts Center' : 'No venue assigned'}
        </span>
      }
      actions={
        <Button variant="primary" onClick={() => setMonth(month + 1)}>
          Next month
        </Button>
      }
      secondaryActions={{
        label: 'More',
        shortcutLabels: { keyNames: { Ctrl: 'Control', '←': 'Left arrow' } },
        items: [
          {
            value: 'previous',
            label: 'Previous month',
            shortcut: ['Ctrl', '←'],
            disabled: month === 8,
          },
          {
            value: 'start',
            label: 'First month',
            shortcut: ['Ctrl', 'Home'],
            disabled: month === 8,
          },
          {
            value: 'venue',
            label: hasVenue ? 'Remove venue' : 'Restore venue',
            variant: hasVenue ? 'destructive' : undefined,
          },
        ],
        onAction: (action) => {
          if (action === 'venue') setHasVenue(!hasVenue);
          else setMonth(action === 'previous' ? month - 1 : 8);
        },
      }}
    />
  );
}

export default {
  group: 'Layout',
  render: PageHeaderDemo,
  icon: 'M3 5h9 M3 10h6 M16 5h5v5h-5z M3 16h18 M3 20h12',
} satisfies Example;
