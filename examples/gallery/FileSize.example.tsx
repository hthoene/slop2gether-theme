import { useState } from 'react';
import {
  DescriptionList,
  FileSize,
  FormField,
  Metric,
  NumberField,
  SegmentedControl,
  SettingRow,
  Switch,
} from '@slop2gether/react';
import type { Example } from './gallery';

const initialBytes = 2_456_789;

function FileSizeDemo() {
  const [locale, setLocale] = useState('en-US');
  const [units, setUnits] = useState('decimal');
  const [bytes, setBytes] = useState(initialBytes);
  const [showBytes, setShowBytes] = useState(true);
  const sizeProps = {
    locale,
    binary: units === 'binary',
    showBytes,
    missingLabel:
      locale === 'de-DE'
        ? 'Größe unbekannt'
        : locale === 'ar-EG'
          ? 'الحجم غير معروف'
          : 'Size unknown',
  };
  const valid = Number.isSafeInteger(bytes) && bytes >= 0;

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
      <SegmentedControl
        label="Units"
        value={units}
        onValueChange={setUnits}
        items={[
          { value: 'decimal', label: 'Decimal' },
          { value: 'binary', label: 'Binary' },
        ]}
      />
      <FormField
        label="Bytes"
        error={valid ? null : 'Enter a whole number from 0 to 9,007,199,254,740,991.'}
      >
        <NumberField
          min={0}
          max={Number.MAX_SAFE_INTEGER}
          defaultValue={initialBytes}
          decreaseLabel="Decrease bytes"
          increaseLabel="Increase bytes"
          onChange={(event) => setBytes(event.currentTarget.valueAsNumber)}
        />
      </FormField>
      <SettingRow label="Show exact byte count">
        <Switch
          checked={showBytes}
          onChange={(event) => setShowBytes(event.currentTarget.checked)}
        />
      </SettingRow>
      <Metric
        label="Download size"
        value={valid ? <FileSize bytes={bytes} {...sizeProps} /> : null}
      />
      <DescriptionList
        items={[
          { id: 'empty', label: 'Empty file', value: <FileSize bytes={0} {...sizeProps} /> },
          { id: 'remote', label: 'Remote file', value: <FileSize bytes={null} {...sizeProps} /> },
        ]}
      />
    </div>
  );
}

export default {
  group: 'Data',
  render: FileSizeDemo,
  icon: 'M5 3h9l5 5v13H5z M14 3v5h5 M8 15h8 M8 13v4 M16 13v4',
} satisfies Example;
