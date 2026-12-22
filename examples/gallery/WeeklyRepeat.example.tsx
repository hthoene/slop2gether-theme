import { useState } from 'react';
import { Stack, WeeklyRepeat, type WeeklyRepeatValue } from '@slop2gether/react';
import type { Example } from './gallery';
import { SessionDates } from './studio-booking';
import { weeklyPlan } from './jetty-radio';

function WeeklyRepeatDemo() {
  const [value, setValue] = useState<WeeklyRepeatValue>({
    weekdays: [2, 4],
    until: '2027-07-29',
  });
  const start = '2027-07-13';
  const { dates, max, error } = weeklyPlan(start, value);
  return (
    <Stack>
      <WeeklyRepeat
        legend="Harbour reports"
        hint="Booth B · 07:30 from 13 July 2027"
        min={start}
        max={max}
        error={error}
        value={value}
        onValueChange={setValue}
      />
      {dates.length > 0 && <SessionDates dates={dates} />}
    </Stack>
  );
}

export default {
  group: 'Fields',
  render: WeeklyRepeatDemo,
  icon: 'M3 5h18v16H3z M3 9h18 M7 3v4 M17 3v4 M8 13h8l-2-2 M16 17H8l2 2',
} satisfies Example;
