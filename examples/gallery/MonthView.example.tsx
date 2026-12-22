import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Button, Dialog, MonthView, Stack } from '@slop2gether/react';
import { DateNavigation } from './calendar-app';
import type { Example } from './gallery';
import { bookingDay, schedule, type Booking } from './jetty-radio';

function MonthViewDemo() {
  const [date, setDate] = useState('2027-07-14');
  const [booking, setBooking] = useState<Booking>();
  const details = useRef<HTMLDialogElement>(null);
  const title = useId();

  useLayoutEffect(() => {
    if (booking) details.current?.showModal();
  }, [booking]);

  return (
    <Stack>
      <Stack direction="row" justify="space-between">
        <strong>Jetty Radio · Studio bookings</strong>
        <DateNavigation date={date} view="Month" bookings={schedule} onChange={setDate} />
      </Stack>
      <MonthView
        label="Studio bookings"
        locale="en-GB"
        value={date}
        onValueChange={setDate}
        events={schedule}
        onEventClick={(event) => {
          setDate(event.date);
          setBooking(schedule.find((item) => item.id === event.id));
        }}
      />
      <Dialog ref={details} aria-labelledby={title} onClose={() => setBooking(undefined)}>
        <h2 className="s2g-dialog-title" id={title}>
          {booking?.title}
        </h2>
        {booking && (
          <p className="s2g-dialog-description">
            {bookingDay(booking.date)} · {booking.start}–{booking.end} · {booking.room}
          </p>
        )}
        <div>{booking?.notes}</div>
        <div className="s2g-dialog-actions">
          <Button onClick={() => details.current?.close()}>Close</Button>
        </div>
      </Dialog>
    </Stack>
  );
}

export default {
  group: 'Data',
  render: MonthViewDemo,
  fullWidth: true,
  icon: 'M3 5h18v16H3z M3 9h18 M3 15h18 M9 9v12 M15 9v12 M7 3v4 M17 3v4',
} satisfies Example;
