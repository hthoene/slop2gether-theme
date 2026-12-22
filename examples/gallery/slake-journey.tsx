import { TextLink, Typography } from '@slop2gether/react';
import { addDays } from '@slop2gether/theme/components/night-availability.mjs';
import { arrivalAdvice, clock, roadClosed, type Span } from './slake-tides';
import { dayText, type PageProps } from './slake-visit';

const mapText =
  'Map. The station and car park are in Orrin. The road runs 900 metres across the mudflat to the ' +
  'mill. The footpath follows the sea wall for 1.6 kilometres.';

function Map() {
  return (
    <svg className="slake-map" viewBox="0 0 560 440" role="img" aria-label={mapText}>
      <rect width="560" height="440" className="slake-sea" />
      <path className="slake-mud" d="M150 226 206 196l96-66 112-8 70 74-54 96-126 40-60 6z" />
      <path
        className="slake-land"
        d="M0 0h560v404q-60 22-122 6t-150-30q-18-18 2-36 24-16 62-20 66-10 78-62 10-52-32-82-46-30-102-4
          -40 22-88 32-40 4-82 28-60 34-126 26z"
      />
      <path className="slake-pond" d="M344 352q50-22 96-46 40 6 38 44-10 34-62 32-58-8-72-30z" />
      <path className="slake-rail" d="M0 60q120 30 220 14T560 30" />
      <path className="slake-road" d="M118 0q-6 70 24 104t64 80" />
      <path className="slake-ford" d="M206 192q40 90 92 150" />
      <path
        className="slake-path"
        d="M214 182q54-14 90-38 60-28 112 6 46 36 34 92-16 62-88 76-36 6-52 20"
      />
      <circle cx="146" cy="78" r="8" className="slake-place" />
      <rect x="196" y="172" width="20" height="20" rx="3" className="slake-place" />
      <path className="slake-place" d="M294 362v-18l13-11 13 11v18z" />
      <g>
        <text x="164" y="62">
          Orrin station
        </text>
        <text x="184" y="176" textAnchor="end">
          Car park, bus
        </text>
        <text x="274" y="388" textAnchor="end">
          Slakehithe Mill
        </text>
        <text x="222" y="286" textAnchor="end">
          Road, 900 m
        </text>
        <text x="462" y="184">
          Sea wall
        </text>
        <text x="462" y="206">
          1.6 km
        </text>
        <text x="408" y="354" textAnchor="middle">
          Pond
        </text>
        <text x="322" y="226" textAnchor="middle">
          Mudflat
        </text>
        <text x="24" y="414" className="slake-water-name">
          Orrin Water
        </text>
      </g>
    </svg>
  );
}

const start = 6 * 60;
const end = 24 * 60;
const share = (minutes: number) => `${((minutes - start) / (end - start)) * 100}%`;

function RoadBar({ spans }: { spans: readonly Span[] }) {
  return (
    <span className="slake-road-bar" aria-hidden="true">
      {spans.map(({ from, to }) => (
        <i
          key={from}
          style={{
            insetInlineStart: share(from),
            inlineSize: `calc(${share(to)} - ${share(from)})`,
          }}
        />
      ))}
    </span>
  );
}

/** Times for a week around the arrival, so late trains and other days can be compared. */
function RoadTimes({ visit, today }: Pick<PageProps, 'visit' | 'today'>) {
  const first = visit.arrival && visit.arrival > today ? addDays(visit.arrival, -1) : today;
  const days = Array.from({ length: 7 }, (_, index) => addDays(first, index));
  const hours = [6, 12, 18, 24];
  return (
    <table className="slake-road-times">
      <caption>When the sea is over the road, 06:00 to midnight</caption>
      <thead>
        <tr>
          <th scope="col">Day</th>
          <th scope="col" aria-label="Time of day">
            <span className="slake-hours" aria-hidden="true">
              {hours.map((hour) => (
                <span key={hour} style={{ insetInlineStart: share(hour * 60) }}>
                  {hour}
                </span>
              ))}
            </span>
          </th>
          <th scope="col">Under water</th>
        </tr>
      </thead>
      <tbody>
        {days.map((date) => {
          const spans = roadClosed(date, start, end);
          const own = date === visit.arrival || date === visit.departure;
          return (
            <tr key={date} data-own={own || undefined}>
              <th scope="row">
                {dayText(date)}
                {own && <small>{date === visit.arrival ? 'you arrive' : 'you leave'}</small>}
              </th>
              <td>
                <RoadBar spans={spans} />
              </td>
              <td>
                {spans.map(({ from, to }) => (
                  <span key={from}>
                    {clock(from)}–{clock(to)}
                  </span>
                ))}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function Journey(page: PageProps) {
  const { headings, visit, today, link } = page;
  return (
    <>
      <div className="slake-opening">
        <Typography as={headings.title} variant="title" data-title="" tabIndex={-1}>
          Getting there
        </Typography>
        <p>
          The road to the mill crosses the mudflat and is under water for about three hours around
          every high tide. The footpath on the sea wall is always dry.
        </p>
        {visit.arrival && (
          <p>
            <strong>{dayText(visit.arrival)}:</strong> {arrivalAdvice(visit.arrival)}
          </p>
        )}
      </div>
      <div className="slake-pair">
        <Map />
        <RoadTimes visit={visit} today={today} />
      </div>
      <div className="slake-ways">
        <section>
          <Typography as={headings.section} variant="heading">
            By train
          </Typography>
          <p>
            Trains stop at Orrin every hour until 21:40. Walk down Hard Lane to the car park, five
            minutes, then take the road or the path. Tell us your train and Ellis brings the
            handcart for your luggage.
          </p>
        </section>
        <section>
          <Typography as={headings.section} variant="heading">
            By car
          </Typography>
          <p>
            Follow the lane past the station to the car park. Read the depth board before you drive
            on. There are six free spaces at the mill. If the board shows water, park and take the
            path. Never try to beat the tide.
          </p>
        </section>
        <section>
          <Typography as={headings.section} variant="heading">
            On foot or with a wheelchair
          </Typography>
          <p>
            The path is 1.6 km of firm gravel, 1.2 m wide, with one ramp of 6 percent at the car
            park. It has no lamps. Bring a torch after dark, or ring and we will meet you.
          </p>
        </section>
      </div>
      <p>
        Arrive between 15:00 and 21:00. For anything later, see{' '}
        <TextLink href={link('rules')}>late arrivals</TextLink>.
      </p>
    </>
  );
}
