import { useState } from 'react';
import { Badge, DescriptionList, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const summary = [
  { id: 'name', label: 'Newsletter', value: 'Studio notes' },
  { id: 'status', label: 'Status', value: <Badge variant="success">Active</Badge> },
  { id: 'audience', label: 'Subscribers', value: 0 },
  { id: 'price', label: 'Monthly price', value: '£3.50' },
  { id: 'owner', label: 'Owner', value: null },
];

const delivery = [
  { id: 'schedule', label: 'Delivery schedule', value: 'Every Friday at 09:00 UTC' },
  { id: 'reply', label: 'Reply address', value: 'studio-updates@newsletters.example.com' },
];

function DescriptionListDemo() {
  const [compact, setCompact] = useState(false);
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="field-demo">
      <label className="row">
        Show delivery details
        <Switch checked={expanded} onChange={(event) => setExpanded(event.currentTarget.checked)} />
      </label>
      <label className="row">
        Compact layout
        <Switch checked={compact} onChange={(event) => setCompact(event.currentTarget.checked)} />
      </label>
      <DescriptionList
        compact={compact}
        items={expanded ? [...summary, ...delivery] : summary}
        missingLabel="Not provided"
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: DescriptionListDemo,
  icon: 'M3 5h5 M12 5h9 M3 12h5 M12 12h9 M3 19h5 M12 19h9',
} satisfies Example;
