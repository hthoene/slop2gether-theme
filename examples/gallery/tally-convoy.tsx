import { useEffect, useState, type ReactNode } from 'react';
import { CorrectionNote, Figure, LiveReport, TextLink } from '@slop2gether/react';
import { BendPlan, ConvoyDrawing } from './tally-convoy-art';
import { address } from './tally-address';
import type { Levels } from './tally-types';

type Entry = { id: string; heading?: string; content: ReactNode };

const entry = (path: string) => address(`convoy/${path}`);

/** Newest first. The first three arrive while the report is open. */
const log: Entry[] = [
  {
    id: '1706',
    heading: 'It is on its plinth’s doorstep',
    content: (
      <p>
        The gates of Crake Hill substation closed behind the last tractor at 17.06, six minutes
        later than planned. It took eight hours. The jacks come out tomorrow and the transformer
        slides the final eleven metres on greased rails.
      </p>
    ),
  },
  {
    id: '1624',
    content: (
      <p>
        Halfway up Crake Hill. The whole load does the speed of the two dogs walking beside it.
        Someone in the lay-by is selling tea.
      </p>
    ),
  },
  {
    id: '1558',
    heading: 'Lights are going back up on Corn Street',
    content: (
      <p>
        The crew has refitted the first four of nine lamp posts at the bend. All nine should be lit
        again by dusk, which is at 21.40 today.
      </p>
    ),
  },
  {
    id: '1535',
    heading: 'Out of the town, into the hill',
    content: (
      <p>
        The load has left the last houses on Crake Hill Road. The rear tractor, along for the ride
        until now, has begun to push. The slope is one in fourteen, the steepest part of the day.
      </p>
    ),
  },
  {
    id: '1450',
    content: (
      <p>
        Buses 4 and 9 are running through the centre again. The 9 is about twenty minutes behind and
        will skip the stop outside the Exchange until the metal plates are lifted.
      </p>
    ),
  },
  {
    id: '1418',
    heading: 'Through the bend with nine centimetres to spare',
    content: (
      <>
        <p>
          It took 48 minutes to turn 90 degrees. The steerer, Hanne Brix, walked backwards in front
          of the rear axles the whole way with a remote control round the neck. The narrowest point
          was the chemist’s awning. Brix measured the gap twice and wrote it on the kerb in chalk.
        </p>
        <Figure
          caption={
            'The bend from Corn Street into Exchange Square. The filled shape is the trailer at ' +
            '13.52, when nothing moved for four minutes.'
          }
          credit="Plan: Owen Tasker, from the haulier’s survey"
        >
          <BendPlan
            label={
              'Plan of a right-angled street corner. A trailer longer than the street is wide ' +
              'stands diagonally across the bend, almost touching an awning on the outer ' +
              'side.'
            }
          />
        </Figure>
      </>
    ),
  },
  {
    id: '1241',
    heading: 'The van has gone. So has the anaesthetic, nearly',
    content: (
      <p>
        The owner of the van came out of the dentist’s on Fuller Street, drove it round the corner
        and went back in for the other tooth. The convoy is moving again after 36 minutes.
      </p>
    ),
  },
  {
    id: '1205',
    heading: 'Stopped by a parked van',
    content: (
      <p>
        A white van is standing inside the cones at the Corn Street bend. The haulier needs the full
        width. Its number has been read out in the café, the bank and the bookmaker’s.
      </p>
    ),
  },
  {
    id: '1048',
    content: (
      <>
        <p>
          Walking pace is generous. We timed the trailer past the 180 metres of station fence at
          just under three minutes, which makes 3.7 kilometres an hour.
        </p>
        <CorrectionNote dateTime="2027-06-08T11:02+01:00" dateLabel="8 June 2027, 11.02">
          This entry first gave the trailer 24 axle lines. It has 22, eleven at each end.
        </CorrectionNote>
      </>
    ),
  },
  {
    id: '0912',
    heading: 'It moves',
    content: (
      <p>
        Twelve minutes late, the load rolled out of the railway yard. About two hundred people
        clapped. A class from Ensedale School counted 176 tyres and was right.
      </p>
    ),
  },
  {
    id: '0640',
    heading: 'Nine lamp posts and two dead trees come out',
    content: (
      <p>
        The crew has cleared the Corn Street bend. The two street trees it had to remove were on our
        list of dead ones. More about those in{' '}
        <TextLink href={address('trees')}>today’s report on the town’s trees</TextLink>.
      </p>
    ),
  },
];

const still = 3;
const clock = (id: string) => `${id.slice(0, 2)}.${id.slice(2)}`;
const instant = (id: string) => `2027-06-08T${id.slice(0, 2)}:${id.slice(2)}+01:00`;

export function latestEntries(arrived: number, count: number) {
  return log
    .slice(still - arrived)
    .filter(({ heading }) => heading)
    .slice(0, count)
    .map(({ id, heading }) => ({
      href: entry(id),
      title: heading!,
      timeLabel: clock(id),
      dateTime: instant(id),
    }));
}

export const updatedAt = (arrived: number) => clock(log[still - arrived].id);

/** Stands in for your connection to the newsroom: entries come in while someone reads. */
export function useArrivals(open: boolean) {
  const [arrived, setArrived] = useState(0);
  useEffect(() => {
    if (!open || arrived === still) return;
    const timer = setTimeout(() => setArrived(arrived + 1), arrived ? 25_000 : 12_000);
    return () => clearTimeout(timer);
  }, [open, arrived]);
  return arrived;
}

function Summary({ arrived }: { arrived: number }) {
  const there = arrived === still;
  return (
    <ul>
      <li>
        {there
          ? 'The transformer reached Crake Hill substation at 17.06. '
          : 'The transformer has left the town and is climbing Crake Hill. '}
        It weighs 214 tonnes, with its trailer and tractors 372.
      </li>
      <li>
        The <TextLink href={entry('1418')}>bend at Corn Street</TextLink> took 48 minutes. A{' '}
        <TextLink href={entry('1205')}>parked van</TextLink> had already cost 36.
      </li>
      <li>
        Buses 4 and 9 run through the centre again.{' '}
        {there
          ? 'Crake Hill Road opens at 18.00.'
          : 'Crake Hill Road stays shut until about 18.00.'}
      </li>
      <li>
        From October the transformer replaces one built in 1971. It feeds Marrowby and the upper
        valley, about 14,000 homes.
      </li>
    </ul>
  );
}

export function ConvoyReport({ arrived, levels }: { arrived: number; levels: Levels }) {
  return (
    <div className="tally-live">
      <Figure
        caption={
          'The load on Station Approach shortly after ten. From bumper to bumper it is 61 ' +
          'metres long, a little more than the front of the Exchange.'
        }
        credit="Drawing: Owen Tasker"
      >
        <ConvoyDrawing
          label={
            'A finned transformer hangs between two trailers with eleven axles each. A ' +
            'tractor is coupled to each end. Beside it, four people in high-visibility vests ' +
            'reach up to the axles’ height.'
          }
        />
      </Figure>
      <LiveReport
        aria-label="Entries"
        headingAs={levels.section}
        summary={<Summary arrived={arrived} />}
        status={arrived === still ? 'Report closed at 17.06' : undefined}
        entries={log.slice(still - arrived).map(({ id, ...rest }) => ({
          ...rest,
          id,
          href: entry(id),
          timeLabel: clock(id),
          dateTime: instant(id),
        }))}
      />
    </div>
  );
}
