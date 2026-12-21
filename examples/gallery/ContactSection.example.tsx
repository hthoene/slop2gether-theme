import { useState } from 'react';
import { ContactSection, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

const hours = {
  label: 'Collection hours',
  items: [
    { id: 'weekdays', label: 'Tuesday–Friday', value: '10:00–18:00' },
    { id: 'saturday', label: 'Saturday', value: '10:00–14:00' },
    { id: 'closed', label: 'Sunday & Monday', value: 'Closed' },
  ],
};

function ContactSectionDemo() {
  const [showHours, setShowHours] = useState(true);
  return (
    <div className="field-demo">
      <label className="row">
        Show opening hours
        <Switch
          checked={showHours}
          onChange={(event) => setShowHours(event.currentTarget.checked)}
        />
      </label>
      <ContactSection
        headingAs="h3"
        heading="Collect your prints"
        intro="Bring your order number to the blue door beside the loading bay."
        address={
          <>
            <strong>North Pier Print Room</strong>
            <br />
            Unit 4, 12 Press Lane
            <br />
            Brighton BN1 1AA
          </>
        }
        links={[
          { href: 'mailto:prints@northpier.example', children: 'prints@northpier.example' },
          { href: 'tel:+441632960042', children: '+44 1632 960042' },
        ]}
        hours={showHours ? hours : undefined}
        style={{ '--s2g-section-padding': 'var(--s2g-space-3) 0' }}
      />
    </div>
  );
}

export default {
  fullWidth: true,
  group: 'Layout',
  render: ContactSectionDemo,
  icon: 'M3 5h18v14H3z M3 6l9 7 9-7',
} satisfies Example;
