import type { ReactNode } from 'react';
import { DescriptionList, PreviousNext, TextLink, Typography } from '@slop2gether/react';
import { stayIssue } from '@slop2gether/theme/components/night-availability.mjs';
import { nextFree } from './slake-home';
import { RoomPlan } from './slake-plans';
import { costs, price, roomById, rooms, total, type Room } from './slake-rooms';
import { address } from './slake-route';
import { MillSection } from './slake-section';
import { guestsText, nightsText, stayText, tooSmall, type PageProps } from './slake-visit';

/** The total for the chosen dates, or the nearest free ones. Both lead straight to the request. */
function RoomOffer({ page, room }: { page: PageProps; room: Room }) {
  const { visit } = page;
  const small = tooSmall(room, visit.guests);
  if (small) return <>{small}</>;
  const stay = nextFree(page, room.id);
  if (!stay) return <>Nothing free around these dates</>;
  const own = page.nights.find(({ id }) => id === room.id)!;
  const wanted = !!visit.departure && !stayIssue(own, visit);
  const next = { ...visit, ...stay, unit: room.id };
  return (
    <span className="slake-offer">
      <strong>{price(total(costs(room, stay, visit.guests)))}</strong>
      <span>
        {!wanted && visit.departure && 'Not possible then. Nearest: '}
        {wanted ? nightsText(next) : `${stayText(next)}, ${nightsText(next)}`}
      </span>
      <TextLink
        href={address({ page: 'request' }, next)}
        aria-label={`Request ${room.name}, ${stayText(next)}`}
      >
        Request
      </TextLink>
    </span>
  );
}

type Row = [label: string, cell: (room: Room) => ReactNode];

function comparison(page: PageProps): Row[] {
  const { visit } = page;
  const dates = visit.departure ? stayText(visit) : 'Next free nights';
  return [
    ['Plan, all to one scale', (room) => <RoomPlan room={room} />],
    [`${dates}, total for ${guestsText(visit)}`, (room) => <RoomOffer page={page} room={room} />],
    ['Where and how many steps', (room) => `${room.floor}. ${room.stairs}.`],
    ['Beds', (room) => room.beds],
    ['Size', (room) => `${room.size} m²`],
    ['Bathroom', (room) => room.bathroom],
    ['What you will hear', (room) => room.hear],
    ['What is missing', (room) => room.missing],
  ];
}

export function Rooms(page: PageProps) {
  return (
    <>
      <div className="slake-opening">
        <Typography as={page.headings.title} variant="title" data-title="" tabIndex={-1}>
          Compare the five rooms
        </Typography>
        <p>
          The higher you sleep, the less you hear of the wheel and the more you climb. Every room
          has something it lacks. We would rather tell you now.
        </p>
      </div>
      <table className="slake-comparison">
        <thead>
          <tr>
            <td />
            {rooms.map(({ id, name }) => (
              <th key={id} scope="col">
                <TextLink href={page.link('room', id)}>{name}</TextLink>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comparison(page).map(([label, cell], index) => (
            <tr key={label} data-plans={index === 0 || undefined}>
              <th scope="row">{label}</th>
              {rooms.map((room) => (
                <td key={room.id}>
                  <TextLink className="slake-cell-name" href={page.link('room', room.id)}>
                    {room.name}
                  </TextLink>
                  <div>{cell(room)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export function RoomPage(page: PageProps) {
  const { route, link, headings } = page;
  const room = roomById(route.room)!;
  const index = rooms.indexOf(room);
  const step = (offset: number) => {
    const next = rooms[index + offset];
    return next && { href: link('room', next.id), title: next.name };
  };
  return (
    <>
      <div className="slake-opening">
        <Typography as={headings.title} variant="title" data-title="" tabIndex={-1}>
          {room.name}
        </Typography>
        <p>{room.about}</p>
      </div>
      <div className="slake-views">
        <figure>
          <MillSection view={room.id} title={`${room.name} in the section through the mill`} />
          <figcaption>{room.floor}, cut open. The bed and the headroom are to scale.</figcaption>
        </figure>
        <figure>
          <RoomPlan room={room} labelled />
          <figcaption>Floor plan, {room.size} m²</figcaption>
        </figure>
      </div>
      <div className="slake-pair">
        <DescriptionList
          items={[
            { id: 'beds', label: 'Beds', value: room.beds },
            { id: 'bath', label: 'Bathroom', value: room.bathroom },
            { id: 'steps', label: 'Steps', value: room.stairs },
            { id: 'hear', label: 'You will hear', value: room.hear },
            { id: 'missing', label: 'What is missing', value: room.missing },
          ]}
        />
        <section className="slake-prose">
          <Typography as={headings.section} variant="heading">
            {page.visit.departure ? 'For your dates' : 'Next free nights'}
          </Typography>
          <RoomOffer page={page} room={room} />
          <p className="slake-note">
            Total for {guestsText(page.visit)}, with the visitor levy
            {room.cleaning ? ' and cleaning' : ''}.
          </p>
          <TextLink href={link('availability')}>See all free nights</TextLink>
        </section>
      </div>
      <PreviousNext aria-label="Other rooms" previous={step(-1)} next={step(1)} />
    </>
  );
}
