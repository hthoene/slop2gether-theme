import { useState } from 'react';
import {
  Button,
  Divider,
  NumberField,
  Select,
  SettingRow,
  Stack,
  Switch,
} from '@slop2gether/react';
import type { Example } from './gallery';

const savedLimit = '20';
const numberRow = { '--s2g-setting-control-max-width': '15.5rem' };

function DailyLimit({ disabled }: { disabled: boolean }) {
  const [limit, setLimit] = useState(savedLimit);
  const valid = Number(limit) >= 1 && Number(limit) <= 50;

  return (
    <SettingRow
      label="Emails per day"
      style={numberRow}
      description={
        <>
          Anything beyond the limit waits for the <strong>next digest</strong>.
        </>
      }
      status={
        limit === savedLimit ? (
          ''
        ) : (
          <>
            was {savedLimit} · <Button onClick={() => setLimit(savedLimit)}>Undo</Button>
          </>
        )
      }
      error={valid ? '' : 'Choose a limit from 1 to 50.'}
    >
      <NumberField
        min={1}
        max={50}
        disabled={disabled}
        value={limit}
        onChange={(event) => setLimit(event.target.value)}
      />
    </SettingRow>
  );
}

function SettingRowDemo() {
  const [enabled, setEnabled] = useState(true);

  return (
    <Stack>
      <SettingRow label="Email digest" description="Get a summary of new comments and mentions.">
        <Switch checked={enabled} onChange={(event) => setEnabled(event.currentTarget.checked)} />
      </SettingRow>
      <Divider />
      <SettingRow label="Delivery schedule">
        <Select defaultValue="weekly" disabled={!enabled}>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </Select>
      </SettingRow>
      <Divider />
      <DailyLimit disabled={!enabled} />
      <Divider />
      <SettingRow label="Wait before sending" style={numberRow}>
        <NumberField unit="min" min={0} max={60} defaultValue={5} disabled={!enabled} />
      </SettingRow>
      <Divider />
      <SettingRow label="Include replies" description="Add replies to threads you follow.">
        <Switch disabled={!enabled} />
      </SettingRow>
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: SettingRowDemo,
  icon: 'M3 6h8 M3 10h5 M3 17h8 M16 5h3a3 3 0 0 1 0 6h-3a3 3 0 0 1 0-6z M14 16h7v4h-7z',
} satisfies Example;
