import { useState } from 'react';
import { Divider, Select, SettingRow, Switch } from '@slop2gether/react';
import type { Example } from './gallery';

function SettingRowDemo() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="field-demo">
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
      <SettingRow label="Include replies" description="Add replies to threads you follow.">
        <Switch disabled={!enabled} />
      </SettingRow>
    </div>
  );
}

export default {
  group: 'Fields',
  render: SettingRowDemo,
  icon: 'M3 6h8 M3 10h5 M3 17h8 M16 5h3a3 3 0 0 1 0 6h-3a3 3 0 0 1 0-6z M14 16h7v4h-7z',
} satisfies Example;
