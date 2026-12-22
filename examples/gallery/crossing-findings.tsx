import { FootnoteReference, TextLink } from '@slop2gether/react';
import {
  ClosureLengths,
  ClosuresByTrain,
  HourlyClosures,
  PeopleOnFoot,
  SchoolQueue,
  SinceCountyCount,
  WeekTables,
} from './crossing-charts';
import { download } from './crossing-data';
import { PlatformDrawing } from './crossing-drawing';

export const sections = [
  { id: 'crossing-hours', label: 'Closed time by hour' },
  { id: 'crossing-lengths', label: 'Short and long closures' },
  { id: 'crossing-platform', label: 'Trains at platform 1' },
  { id: 'crossing-change', label: 'Change since 2021' },
  { id: 'crossing-queue', label: 'The queue to Mill Road' },
  { id: 'crossing-foot', label: 'People on foot' },
  { id: 'crossing-requests', label: 'What we are asking for' },
  { id: 'crossing-method', label: 'How we counted' },
  { id: 'crossing-data', label: 'Tables and data' },
] as const;

export const notes = [
  {
    id: 'crossing-note-median',
    content: 'This is the median. Half of the closures were shorter and half were longer.',
  },
  {
    id: 'crossing-note-county',
    content:
      'County highways team, Sallow Lane traffic count, Wednesday 13 October 2021, 7 am to 7 pm. ' +
      'The count gives closed time in whole minutes for each two-hour period.',
  },
  {
    id: 'crossing-note-timetable',
    content:
      'Eastmark Rail, weekday timetables from May 2021 and from December 2023. The later one adds ' +
      'a second stopping train to Corran in each hour from 7 to 9 am and from 3 to 7 pm.',
  },
  {
    id: 'crossing-note-junction',
    content:
      'We measured 104 metres from the barrier to the junction and counted queues of cars at ' +
      'three different times. The eighteenth car stood level with the junction each time.',
  },
];

type HeadingTag = 'h2' | 'h4';

export function Findings({ as: Heading }: { as: HeadingTag }) {
  return (
    <>
      <Heading id="crossing-hours">
        At school and work times, the road is shut for a third of every hour
      </Heading>
      <p>
        On weekdays between 7 and 9&nbsp;am the barriers were down for an average of 20&nbsp;minutes
        in every hour. Between 4 and 6&nbsp;pm it was 21&nbsp;minutes. The middle of the day is
        easier. From 9&nbsp;am to 3&nbsp;pm the average was 12&nbsp;minutes, and after 8&nbsp;pm it
        was 10.
      </p>
      <HourlyClosures />

      <Heading id="crossing-lengths">Three closures in ten take up half of the closed time</Heading>
      <p>
        The barriers were down for 23&nbsp;hours 55&nbsp;minutes of the 112&nbsp;hours we watched,
        just over a fifth. A typical closure is short, at 2&nbsp;minutes 7&nbsp;seconds.
        <FootnoteReference note="crossing-note-median" /> Few come close to four minutes. Of the 480
        closures, 330 were over within three minutes and only 10 lasted between three and four.
      </p>
      <p>
        The other 140 lasted four minutes or more. Together they kept the road shut for
        12&nbsp;hours 18&nbsp;minutes, which is 51% of all closed time.
      </p>
      <ClosureLengths />

      <Heading id="crossing-platform">The long closures are trains waiting at platform 1</Heading>
      <p>
        The station is just west of the crossing, so the direction of a stopping train matters. A
        train to Corran reaches platform 1 before it reaches the road. The barriers come down as it
        approaches, stay down while passengers get on and off, and lift once it has crossed. A train
        to Wickstow crosses first and stops at platform 2 with the road already open behind it.
      </p>
      <PlatformDrawing />
      <p>
        A closure for a stopping train to Corran typically lasted 5&nbsp;minutes 8&nbsp;seconds. For
        one to Wickstow it was 2&nbsp;minutes 10&nbsp;seconds. Of the 140 long closures, 124 were
        for a single train to Corran. In the other 16, several trains passed before the barriers
        lifted.
      </p>
      <ClosuresByTrain />
      <p>
        Freight was the cause residents named most often at our spring meeting. It accounts for 18
        closures and 4% of the closed time.
      </p>

      <Heading id="crossing-change">The busiest hours have become worse since 2021</Heading>
      <p>
        The county timed the crossing on one Wednesday in October 2021.
        <FootnoteReference note="crossing-note-county" /> Over the same twelve hours on our
        Wednesday, the barriers were down for 178&nbsp;minutes instead of 133. Of the 45 extra
        minutes, 39 fall between 7 and 9&nbsp;am and between 3 and 7&nbsp;pm. Those are the hours in
        which Eastmark Rail added a second stopping train to Corran in December 2023.
        <FootnoteReference note="crossing-note-timetable" />
      </p>
      <SinceCountyCount />
      <p>
        This compares two single days, and fewer people were travelling in 2021. The timing fits the
        new timetable. It does not prove that the timetable is the only reason.
      </p>

      <Heading id="crossing-queue">The longest closures back traffic up to Mill Road</Heading>
      <p>
        A queue of 18&nbsp;vehicles on the town side reaches the Mill Road junction.
        <FootnoteReference note="crossing-note-junction" /> That happened 21 times in the week,
        always on a weekday and always during a closure of four minutes or more.
      </p>
      <p>
        The half hour before school shows how it builds up. We logged 17 closures between 8:15 and
        8:45&nbsp;am on the five weekdays. In the 14 shortest, no more than 12&nbsp;vehicles were
        waiting. The three longest left 20, 18 and 27.
      </p>
      <SchoolQueue />
      <p>
        The longest closure of the week is among them. On Tuesday the barriers came down at
        8:38&nbsp;am and stayed down for 8&nbsp;minutes 37&nbsp;seconds while several trains passed.
      </p>

      <Heading id="crossing-foot">
        In a long closure, more than a quarter of people on foot stop waiting
      </Heading>
      <p>
        When the barriers stayed down for four minutes or more, 143 of the 608 people who arrived on
        foot took the footbridge and 23 turned back. In shorter closures, 15 of 482 took the bridge
        and nobody turned back.
      </p>
      <PeopleOnFoot />
      <p>
        The footbridge has 43 steps on each side and no lift. For anyone with a pram, a wheelchair
        or a loaded bicycle, waiting is the only way across.
      </p>

      <Requests as={Heading} />
      <Method as={Heading} />

      <Heading id="crossing-data">Tables and data</Heading>
      <p>
        The log has one row for each closure, with the date and time, its length, the kind of train,
        the queue on the town side and what people on foot did.{' '}
        <TextLink download={download.download} href={download.href}>
          Download the closure log ({download.size})
        </TextLink>
        . Closed minutes for every hour are in Figure 1.
      </p>
      <WeekTables />
    </>
  );
}

function Requests({ as: Heading }: { as: HeadingTag }) {
  return (
    <>
      <Heading id="crossing-requests">What we are asking for</Heading>
      <p>
        If each closure for a single stopping train to Corran had lasted 2&nbsp;minutes
        10&nbsp;seconds, as it does towards Wickstow, the road would have been open for another
        6&nbsp;hours 11&nbsp;minutes that week. That would cut the closed time by about a quarter.
        It is a calculation from our log, and only the railway can say how much of it is possible.
      </p>
      <ol>
        <li>
          <strong>Eastmark Rail</strong> should say by the end of February 2027 whether the barriers
          can safely stay up until a train at platform 1 is ready to leave, and what that would
          cost.
        </li>
        <li>
          <strong>The county highways team</strong> should mark a keep-clear box at the Mill Road
          junction, so that a queue for the crossing no longer blocks the road into town.
        </li>
        <li>
          <strong>Both</strong> should agree to a second count in October 2027 that uses the same
          method, so that any change can be measured.
        </li>
      </ol>
      <p>
        We will go through the findings at Sallow Lane Hall on Tuesday 12 January 2027 at
        7:30&nbsp;pm. Eastmark Rail and the county have been invited.
      </p>
    </>
  );
}

function Method({ as: Heading }: { as: HeadingTag }) {
  return (
    <>
      <Heading id="crossing-method">How we counted, and what the log cannot show</Heading>
      <p>
        From Monday 5 to Sunday 11 October 2026, 23 volunteers watched the crossing from 6&nbsp;am
        to 10&nbsp;pm in pairs, in shifts of four hours. One person timed each closure, from the
        moment the barriers began to fall until they were fully raised. The other counted vehicles
        on the town side as the barriers lifted and noted what people on foot did. On Thursday
        morning two pairs logged the same two hours separately. Their times differed by four seconds
        at most.
      </p>
      <ul>
        <li>
          It was one week in term time. School holidays, summer weekends and winter weather may look
          different.
        </li>
        <li>
          We watched from the roadside. When several trains passed in one closure, we could not tell
          how much of the wait belonged to each.
        </li>
        <li>
          We counted vehicles on the town side only. The queue on the far side is not in the log.
        </li>
        <li>
          We did not record who was waiting with a pram, a wheelchair or a bicycle, or where people
          who turned back went next.
        </li>
        <li>
          Nights are missing. We have no figures for closures between 10&nbsp;pm and 6&nbsp;am.
        </li>
      </ul>
    </>
  );
}
