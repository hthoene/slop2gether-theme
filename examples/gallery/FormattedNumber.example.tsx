import { useState } from 'react';
import {
  DataTable,
  FormattedNumber,
  Metric,
  SegmentedControl,
  SettingRow,
  Switch,
} from '@slop2gether/react';
import type { Example } from './gallery';

const numberFormats = [
  { value: 'en-US', label: 'English' },
  { value: 'de-DE', label: 'Deutsch' },
  { value: 'ar-EG', label: 'العربية' },
];

function FormattedNumberDemo() {
  const [locale, setLocale] = useState('en-US');
  const [arabic, setArabic] = useState(false);

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Number format"
        items={numberFormats}
        value={locale}
        onValueChange={setLocale}
      />
      <SettingRow label="Arabic labels">
        <Switch checked={arabic} onChange={(event) => setArabic(event.currentTarget.checked)} />
      </SettingRow>
      <div className="field-demo" dir={arabic ? 'rtl' : 'ltr'} lang={arabic ? 'ar' : 'en'}>
        <Metric
          label={arabic ? 'صافي الإيرادات' : 'Net revenue'}
          value={
            <FormattedNumber
              value={12840.5}
              locale={locale}
              options={{ style: 'currency', currency: 'EUR' }}
            />
          }
        />
        <DataTable caption={arabic ? 'مبيعات شهر مارس' : 'March sales'}>
          <tbody>
            <tr>
              <th scope="row">{arabic ? 'الطلبات' : 'Orders'}</th>
              <td data-numeric>
                <FormattedNumber value={1248} locale={locale} />
              </td>
            </tr>
            <tr>
              <th scope="row">{arabic ? 'التغير منذ فبراير' : 'Change since February'}</th>
              <td data-numeric>
                <FormattedNumber
                  value={-0.125}
                  locale={locale}
                  options={{ style: 'percent', maximumFractionDigits: 1 }}
                />
              </td>
            </tr>
          </tbody>
        </DataTable>
      </div>
    </div>
  );
}

export default {
  group: 'Data',
  render: FormattedNumberDemo,
  icon: 'M5 19 19 5 M6 3a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M18 15a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
} satisfies Example;
