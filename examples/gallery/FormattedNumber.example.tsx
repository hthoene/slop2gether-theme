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

const euros = { style: 'currency', currency: 'EUR' } as const;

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
          value={<FormattedNumber value={12840.5} locale={locale} options={euros} />}
        />
        <SalesTable locale={locale} arabic={arabic} />
      </div>
    </div>
  );
}

function SalesTable({ locale, arabic }: { locale: string; arabic: boolean }) {
  return (
    <DataTable caption={arabic ? 'مبيعات شهر مارس' : 'March sales'}>
      <tbody>
        <tr>
          <th scope="row">{arabic ? 'الطلبات' : 'Orders'}</th>
          <td data-numeric>
            <FormattedNumber value={1248} locale={locale} />
          </td>
        </tr>
        <tr>
          <th scope="row">{arabic ? 'سعر الوحدة' : 'Unit price'}</th>
          <td data-numeric>
            <FormattedNumber value={[4.5, 18]} locale={locale} options={euros} />
          </td>
        </tr>
        <tr>
          <th scope="row">{arabic ? 'الخصم' : 'Discount'}</th>
          <td data-numeric>
            <FormattedNumber value={[0.05, 0.25]} locale={locale} options={{ style: 'percent' }} />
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
        <FulfillmentRows locale={locale} arabic={arabic} />
      </tbody>
    </DataTable>
  );
}

function FulfillmentRows({ locale, arabic }: { locale: string; arabic: boolean }) {
  const missing = {
    lang: arabic ? 'ar' : 'en',
    missingLabel: arabic ? 'لا توجد بيانات' : 'No data',
  };

  return (
    <>
      <tr>
        <th scope="row">{arabic ? 'الطلبات الملغاة' : 'Canceled orders'}</th>
        <td data-numeric>
          <FormattedNumber value={0} locale={locale} />
        </td>
      </tr>
      <tr>
        <th scope="row">{arabic ? 'المرتجعات' : 'Returns'}</th>
        <td data-numeric>
          <FormattedNumber value={null} locale={locale} {...missing} />
        </td>
      </tr>
      <tr>
        <th scope="row">{arabic ? 'رسوم الشحن' : 'Shipping fees'}</th>
        <td data-numeric>
          <FormattedNumber value={[0, NaN]} locale={locale} options={euros} {...missing} />
        </td>
      </tr>
    </>
  );
}

export default {
  group: 'Data',
  render: FormattedNumberDemo,
  icon: 'M5 19 19 5 M6 3a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M18 15a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
} satisfies Example;
