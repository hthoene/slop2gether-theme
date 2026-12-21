import { useState } from 'react';
import { Stack, Switch, TextLink } from '@slop2gether/react';
import type { Example } from './gallery';

function TextLinkDemo() {
  const [locked, setLocked] = useState(false);
  return (
    <Stack>
      <label className="row">
        Disable the tabs link
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </label>
      <p>
        Use{' '}
        <TextLink href="#example-tabs" aria-disabled={locked ? 'true' : 'false'}>
          tabs
        </TextLink>{' '}
        to switch views. To show the path to the current page, try{' '}
        <TextLink href="#example-breadcrumbs">@slop2gether/react/breadcrumbs</TextLink>.
      </p>
    </Stack>
  );
}

export default {
  group: 'Navigation',
  render: TextLinkDemo,
  icon: 'M4 5h16 M12 5v11 M8 16h8 M4 20h16',
} satisfies Example;
