import { useState } from 'react';
import { SegmentedControl, type DateFieldProps } from '@slop2gether/react';

export function useDatePickerWeeks() {
  const [layout, setLayout] = useState('default');
  const weekStartsOn: DateFieldProps['weekStartsOn'] =
    layout === 'default' ? undefined : layout === 'sunday' ? 0 : 1;
  return {
    options: { weekStartsOn, showWeekNumbers: layout === 'iso' },
    control: (
      <SegmentedControl
        label="Week layout"
        value={layout}
        onValueChange={setLayout}
        items={[
          { value: 'default', label: 'Default' },
          { value: 'sunday', label: 'Sunday' },
          { value: 'monday', label: 'Monday' },
          { value: 'iso', label: 'Monday + ISO weeks' },
        ]}
      />
    ),
  };
}
