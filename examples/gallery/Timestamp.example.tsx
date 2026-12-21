import { useState } from 'react';
import {
  DescriptionList,
  SegmentedControl,
  Select,
  SettingRow,
  Timestamp,
} from '@slop2gether/react';
import type { Example } from './gallery';

function TimestampDemo() {
  const [locale, setLocale] = useState('en-US');
  const [timeZone, setTimeZone] = useState('America/New_York');
  const [format, setFormat] = useState('relative');
  const [start] = useState(Date.now);
  const options = {
    locale,
    timeZone,
    compact: format === 'compact',
    relative: format === 'relative' || format === 'short',
    relativeStyle: format === 'short' ? 'short' : 'long',
  } as const;

  const saved = <Timestamp {...options} value={start - 5 * 60_000} />;
  const scheduled = <Timestamp {...options} value={start + 3 * 3_600_000} />;

  return (
    <div className="field-demo">
      <SettingRow label="Language">
        <Select value={locale} onChange={(event) => setLocale(event.currentTarget.value)}>
          <option value="en-US">English (US)</option>
          <option value="de-DE">Deutsch</option>
          <option value="ja-JP">日本語</option>
        </Select>
      </SettingRow>
      <SettingRow label="Time zone">
        <Select value={timeZone} onChange={(event) => setTimeZone(event.currentTarget.value)}>
          <option value="America/New_York">New York</option>
          <option value="Europe/Berlin">Berlin</option>
          <option value="Asia/Tokyo">Tokyo</option>
          <option value="UTC">UTC</option>
        </Select>
      </SettingRow>
      <SegmentedControl
        label="Time format"
        items={[
          { value: 'absolute', label: 'Full' },
          { value: 'compact', label: 'Compact' },
          { value: 'relative', label: 'Relative' },
          { value: 'short', label: 'Short relative' },
        ]}
        value={format}
        onValueChange={setFormat}
      />
      <DescriptionList
        items={[
          { id: 'saved', label: 'Draft saved', value: saved },
          { id: 'send', label: 'Scheduled delivery', value: scheduled },
        ]}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: TimestampDemo,
  icon: 'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18 M12 7v5l4 2',
} satisfies Example;
