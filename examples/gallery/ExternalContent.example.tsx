import { useState } from 'react';
import { ExternalContent, SettingRow, Stack, Switch } from '@slop2gether/react';
import type { Example } from './gallery';
import { BridgeFilm } from './bridge-film';

function ExternalContentDemo() {
  const [allowed, setAllowed] = useState(false);
  const [visit, setVisit] = useState(0);

  return (
    <Stack>
      <ExternalContent
        key={visit}
        label="Film: how the swing bridge opens"
        provider="Reelhouse"
        description="Reelhouse receives your IP address and sets a cookie that counts views."
        allowed={allowed}
        onAlwaysAllow={() => setAllowed(true)}
      >
        <BridgeFilm />
      </ExternalContent>
      <SettingRow label="Always load films" description="Turn this off to remove the film again.">
        <Switch
          checked={allowed}
          onChange={(event) => {
            setAllowed(event.currentTarget.checked);
            if (!event.currentTarget.checked) setVisit(visit + 1);
          }}
        />
      </SettingRow>
    </Stack>
  );
}

export default {
  group: 'Layout',
  render: ExternalContentDemo,
  icon: 'M3 5h18v14H3z M10 9l5 3-5 3z',
} satisfies Example;
