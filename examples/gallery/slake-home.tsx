import { TextLink, Typography } from '@slop2gether/react';
import {
  addDays,
  nearestStay,
  stayIssue,
} from '@slop2gether/theme/components/night-availability.mjs';
import { costs, price, rooms, total, type Room } from './slake-rooms';
import { address } from './slake-route';
import { MillSection } from './slake-section';
import { roadClosed, spanText, wheelTurns } from './slake-tides';
import { guestsText, stayText, suits, tooSmall, type PageProps } from './slake-visit';

function cheapest({ nights }: PageProps, room: Room) {
  const own = nights.find(({ id }) => id === room.id)!.nights;
  return Math.min(...Object.values(own).flatMap((night) => (night.taken ? [] : [night.price])));
}

function FloorLabel({ room, page }: { room: Room; page: PageProps }) {
  return (
    <li data-floor={room.id}>
      <TextLink href={page.link('room', room.id)}>{room.name}</TextLink>
      <span>
        {room.steps ? `${room.steps} steps` : 'No steps'}, from {price(cheapest(page, room))}
        <span className="slake-wide"> a night</span>
      </span>
    </li>
  );
}

const joinTimes = (spans: { from: number; to: number }[]) =>
  spans.map(spanText).join(' and ') || 'not between 08:00 and 21:00';

function Today({ today }: { today: string }) {
  return (
    <dl className="slake-today">
      <div>
        <dt>Road under water today</dt>
        <dd>{joinTimes(roadClosed(today))}</dd>
      </div>
      <div>
        <dt>Wheel turns today</dt>
        <dd>{joinTimes(wheelTurns(today))}</dd>
      </div>
    </dl>
  );
}

/** The next weekends with a free room, so that a common question needs no calendar. */
function Weekends(page: PageProps) {
  const { today, visit, nights } = page;
  const toFriday = (5 - new Date(today).getUTCDay() + 7) % 7;
  const weekends = Array.from({ length: 5 }, (_, index) => {
    const arrival = addDays(today, toFriday + index * 7);
    const stay = { ...visit, unit: undefined, arrival, departure: addDays(arrival, 2) };
    const free = nights.filter((room) => suits(room, stay));
    const lowest = Math.min(...free.map((room) => total(costs(room, stay, visit.guests))));
    return { stay, free, lowest };
  });
  return (
    <ul className="slake-weekends">
      {weekends.map(({ stay, free, lowest }) => (
        <li key={stay.arrival}>
          <TextLink href={address({ page: 'availability' }, stay)}>{stayText(stay)}</TextLink>
          <span>{free.length ? free.map(({ name }) => name).join(', ') : 'All taken'}</span>
          <strong>{free.length > 0 && `from ${price(lowest)}`}</strong>
        </li>
      ))}
    </ul>
  );
}

const sectionText =
  'Section through Slakehithe Mill. The water wheel is at ground level, with four rooms on four ' +
  'floors beside it. The Eel House stands apart on the dam.';

export function Home(page: PageProps) {
  const { headings, today, link } = page;
  const [eel] = rooms.filter(({ id }) => id === 'eel');
  return (
    <>
      <div className="slake-opening slake-welcome">
        <Typography as={headings.title} variant="title" data-title="" tabIndex={-1}>
          Five rooms in a tide mill that still turns
        </Typography>
        <p>
          Twice a day the sea fills our pond and covers the road. When it has dropped again, the
          wheel runs for two or three hours. The floor you sleep on decides how much of that you
          hear, and how many stairs you climb.
        </p>
      </div>
      <div className="slake-stage">
        <MillSection title={sectionText} />
        <ol reversed aria-label="Rooms from the roof down">
          {rooms.map((room) => (
            <FloorLabel key={room.id} room={room} page={page} />
          ))}
        </ol>
      </div>
      <Today today={today} />
      <div className="slake-pair">
        <section>
          <Typography as={headings.section} variant="heading">
            The next five weekends
          </Typography>
          <p className="slake-note">
            Friday to Sunday for {guestsText(page.visit)}. The price is the total for both nights.
          </p>
          <Weekends {...page} />
          <TextLink href={link('availability')}>All free nights and prices</TextLink>
        </section>
        <section className="slake-prose">
          <Typography as={headings.section} variant="heading">
            Is it for you?
          </Typography>
          <p>
            Come if you like machines, mud and wading birds. The kitchen on the ground floor is
            shared by everyone, and Maud grinds the breakfast flour herself when the tide allows.
          </p>
          <p>
            Do not come for quiet afternoons in the Wheel Room, for television, or if you need to
            leave at a moment’s notice. For about three hours around every high tide the only way
            out is <TextLink href={link('journey')}>the footpath on the sea wall</TextLink>.
          </p>
          <p>
            Bringing a dog or two children? Then it is the{' '}
            <TextLink href={link('room', eel.id)}>{eel.name}</TextLink>. If stairs are a problem,
            look at <TextLink href={link('room', 'wheel')}>the Wheel Room</TextLink>.
          </p>
        </section>
      </div>
    </>
  );
}

/** The nearest free stay for one room, from the chosen dates or from tomorrow. */
export function nextFree(page: PageProps, id: string) {
  const { visit, today } = page;
  const room = page.nights.find((item) => item.id === id)!;
  if (tooSmall(room, visit.guests)) return;
  const arrival = visit.arrival || addDays(today, 1);
  const wanted = { arrival, departure: visit.departure || addDays(arrival, 2) };
  return stayIssue(room, wanted) ? nearestStay(room, wanted) : wanted;
}
