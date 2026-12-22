import { NightAvailability, SegmentedControl, TextLink, Typography } from '@slop2gether/react';
import { costs, levy, plural, price, total, type Extras, type RoomNights } from './slake-rooms';
import { arrivalAdvice } from './slake-tides';
import {
  chosenRoom,
  guestsText,
  nightsText,
  stayText,
  tooSmall,
  type PageProps,
} from './slake-visit';
import type { Visit } from './slake-route';

/** Every cost is listed as soon as a room is chosen. Nothing is added later. */
export function Costs({
  room,
  visit,
  extras,
}: {
  room: RoomNights;
  visit: Visit;
  extras?: Extras;
}) {
  const lines = costs(room, visit, visit.guests, extras);
  return (
    <dl className="slake-costs" aria-label="Costs">
      {lines.map(({ label, amount }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{price(amount)}</dd>
        </div>
      ))}
      <div data-total="">
        <dt>Total</dt>
        <dd>{price(total(lines))}</dd>
      </div>
    </dl>
  );
}

function Choice(page: PageProps) {
  const { visit, headings, link } = page;
  const room = chosenRoom(page);
  if (!room) return null;
  return (
    <section className="slake-choice" aria-label="Your choice">
      <div>
        <Typography as={headings.section} variant="heading">
          {room.name}, {stayText(visit)}
        </Typography>
        <p>
          {nightsText(visit)} for {guestsText(visit)}. {room.stairs}.
        </p>
        <p>{arrivalAdvice(visit.arrival)}</p>
        <a className="s2g-button" data-variant="primary" href={link('request')}>
          Request this stay
        </a>
      </div>
      <Costs room={room} visit={visit} />
    </section>
  );
}

function costNote(room: RoomNights) {
  return room.cleaning ? `With levy and ${price(room.cleaning)} cleaning` : 'With visitor levy';
}

export function Availability(page: PageProps) {
  const { visit, nights, today, lastDay, setVisit, headings, link } = page;
  const units = nights.map((room) => ({
    ...room,
    heading: <TextLink href={link('room', room.id)}>{room.name}</TextLink>,
    details: `Sleeps ${room.sleeps}, ${room.steps ? plural(room.steps, 'step') : 'no steps'}`,
    unavailable: tooSmall(room, visit.guests),
  }));
  return (
    <>
      <div className="slake-opening">
        <Typography as={headings.title} variant="title" data-title="" tabIndex={-1}>
          Free nights and prices
        </Typography>
        <p>
          Prices in the plan are per room and night. Totals include the visitor levy of{' '}
          {price(levy)} a head and night, and cleaning in the Eel House. Breakfast is extra and up
          to you.
        </p>
      </div>
      <div className="slake-guests">
        <span aria-hidden="true">Guests</span>
        <SegmentedControl
          label="Guests"
          value={String(visit.guests)}
          onValueChange={(guests) => setVisit({ guests: Number(guests) })}
          items={['1', '2', '3', '4'].map((value) => ({ value, label: value }))}
        />
      </div>
      <NightAvailability
        label="Free nights by room"
        units={units}
        from={today}
        to={lastDay}
        value={visit}
        onValueChange={({ arrival, departure, unit }) => setVisit({ arrival, departure, unit })}
        formatPrice={price}
        getTotal={(room, stay) => ({
          amount: total(costs(room, stay, visit.guests)),
          note: costNote(room),
        })}
        initialDate={page.view}
        onVisibleDateChange={page.setView}
        locale="en-GB"
      />
      <Choice {...page} />
    </>
  );
}
