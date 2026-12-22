import { useState } from 'react';
import { ContactPicker, Typography } from '@slop2gether/react';
import { festivalContacts } from './festival-chats';
import type { Example } from './gallery';

function ContactPickerDemo() {
  const [people, setPeople] = useState(['kit']);
  return (
    <div style={{ maxInlineSize: '24rem', marginInline: 'auto' }}>
      <Typography as="h3" variant="heading">
        Who needs the stage plot?
      </Typography>
      <ContactPicker
        style={{ marginBlockStart: 'var(--s2g-space-3)' }}
        label="Stage plot recipients"
        searchLabel="Search by name or role"
        contacts={festivalContacts}
        multiple
        value={people}
        onValueChange={setPeople}
      />
    </div>
  );
}

export default {
  group: 'Fields',
  render: ContactPickerDemo,
  icon: 'M15 20v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M15 11l2 2 5-5',
} satisfies Example;
