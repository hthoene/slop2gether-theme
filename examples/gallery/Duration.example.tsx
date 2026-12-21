import { useState } from 'react';
import {
  DescriptionList,
  Duration,
  type DurationProps,
  FormField,
  NumberField,
  SegmentedControl,
} from '@slop2gether/react';
import type { Example } from './gallery';

function DurationDemo() {
  const [locale, setLocale] = useState('en-US');
  const [seconds, setSeconds] = useState(4345);
  const valid = Number.isSafeInteger(seconds) && seconds >= 0;
  const display = (unitDisplay: DurationProps['unitDisplay']) =>
    valid ? <Duration seconds={seconds} locale={locale} unitDisplay={unitDisplay} /> : '—';

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Language"
        value={locale}
        onValueChange={setLocale}
        items={[
          { value: 'en-US', label: 'English' },
          { value: 'de-DE', label: 'Deutsch' },
          { value: 'ar-EG', label: 'العربية' },
        ]}
      />
      <FormField
        label="Total seconds"
        error={valid ? null : 'Enter a whole number of seconds starting at zero.'}
      >
        <NumberField
          min={0}
          max={Number.MAX_SAFE_INTEGER}
          defaultValue={4345}
          decreaseLabel="Decrease seconds"
          increaseLabel="Increase seconds"
          onChange={(event) => setSeconds(event.currentTarget.valueAsNumber)}
        />
      </FormField>
      <DescriptionList
        items={[
          { id: 'short', label: 'Compact', value: display('short') },
          { id: 'long', label: 'Full units', value: display('long') },
          { id: 'digital', label: 'Digital', value: display('digital') },
        ]}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: DurationDemo,
  icon: 'M9 3h6 M12 3v3 M18 8l2-2 M12 6a8 8 0 1 1 0 16 8 8 0 1 1 0-16 M12 14l3-4',
} satisfies Example;
