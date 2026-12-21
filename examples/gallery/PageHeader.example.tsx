import { useState } from 'react';
import { Button, PageHeader, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });

function PageHeaderDemo() {
  const [month, setMonth] = useState(10);
  const [hasVenue, setHasVenue] = useState(true);
  const [venue, setVenue] = useState('Riverside Arts Center');
  const [ignoreAccents, setIgnoreAccents] = useState(false);

  return (
    <div className="field-demo">
      <label className="row">
        Ignore accents
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
      </label>
      <p>
        Turn on “Ignore accents” and open “More” at 320 px. Type <strong>ev</strong> to focus Évora
        studio. Press Enter to change the venue.
      </p>
      <PageHeader
        heading="Community workshop schedule"
        headingAs="h3"
        style={{ '--s2g-action-menu-width': '17rem' }}
        description={
          <span aria-live="polite">
            {monthLabel.format(new Date(2026, month, 1))} · {hasVenue ? venue : 'No venue assigned'}
          </span>
        }
        actions={
          <Button variant="primary" onClick={() => setMonth(month + 1)}>
            Next month
          </Button>
        }
        secondaryActions={{
          label: 'More',
          ignoreAccents,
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
              value: 'evora',
              label: 'Évora studio',
              disabled: hasVenue && venue === 'Évora studio',
            },
            {
              value: 'venue',
              label: hasVenue ? 'Remove venue' : 'Restore venue',
              variant: hasVenue ? 'destructive' : undefined,
            },
          ],
          onAction: (action) => {
            if (action === 'evora') {
              setVenue('Évora studio');
              setHasVenue(true);
            } else if (action === 'venue') setHasVenue(!hasVenue);
            else setMonth(action === 'previous' ? month - 1 : 8);
          },
        }}
      />
    </div>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: PageHeaderDemo,
  icon: 'M3 5h9 M3 10h6 M16 5h5v5h-5z M3 16h18 M3 20h12',
} satisfies Example;
