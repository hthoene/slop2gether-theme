import { DataTable } from '@slop2gether/react';
import type { Story } from './tally-types';

function CricketStory() {
  return (
    <>
      <p>
        At twenty to eight on Monday Marrowby were all out for 31. Two of the batters had not taken
        their pads off when the tea urn was switched on. An hour later they were being carried round
        the boundary.
      </p>
      <p>
        Crake Vale needed 32 to win and had three hours of light to get them. They got 27. Noor
        Haddix, who is seventeen and had an exam in the morning, took six wickets for nine runs from
        the railway end, four of them with the same ball: slow, full, and dropping at the last
        moment as if it had remembered something.
      </p>
      <DataTable caption="Marrowby v Crake Vale, evening league, 7 June 2027" compact>
        <thead>
          <tr>
            <th scope="col">Team</th>
            <th scope="col" data-numeric>
              Runs
            </th>
            <th scope="col" data-numeric>
              Overs
            </th>
            <th scope="col" data-numeric>
              Extras
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Marrowby</th>
            <td data-numeric>31</td>
            <td data-numeric>13.2</td>
            <td data-numeric>9</td>
          </tr>
          <tr>
            <th scope="row">Crake Vale</th>
            <td data-numeric>27</td>
            <td data-numeric>14.5</td>
            <td data-numeric>4</td>
          </tr>
        </tbody>
      </DataTable>
      <p>
        Nobody on either side reached double figures. Marrowby’s top scorer was extras, with nine.
        The pitch had not seen rain for 26 days, and the ball sometimes jumped and sometimes simply
        lay down.
      </p>
      <p>
        The last wicket was a run out. Both Crake Vale batters ended up at the same end, had a short
        conversation and shook hands. Marrowby are third in the table. Haddix says the exam was
        geography.
      </p>
    </>
  );
}

export const sportStories: Story[] = [
  {
    id: 'cricket',
    desk: 'sport',
    title: 'Marrowby are all out for 31, and win',
    summary:
      'Crake Vale needed 32 with three hours of light left. Noor Haddix, seventeen, took six ' +
      'wickets for nine runs.',
    writer: 'jonah',
    date: '2027-06-08',
    Body: CricketStory,
    related: ['goalkeeper', 'marathon'],
  },
  {
    id: 'goalkeeper',
    desk: 'sport',
    short: true,
    title: 'Under-15s need a goalkeeper by Saturday',
    summary:
      'The girls’ under-15s play the valley final at eleven on Saturday. Their goalkeeper ' +
      'broke a thumb on Sunday, closing a car door.',
    writer: 'jonah',
    date: '2027-06-08',
    Body: () => (
      <p>
        Training is at five on Wednesday behind the brewery. Gloves are there. Experience would be
        lovely, says the coach, but tall will do.
      </p>
    ),
  },
  {
    id: 'marathon',
    desk: 'sport',
    short: true,
    title: 'Half marathon starts two hours earlier because of the heat',
    summary:
      'The Marrowby half marathon on 20 June starts at eight instead of ten. Numbers can be ' +
      'collected from half past six.',
    writer: 'jonah',
    date: '2027-06-07',
    Body: () => (
      <p>
        There will be water at every second kilometre instead of every fourth. The route is
        unchanged and still goes up Crake Hill, about which the organisers have received the usual
        letters.
      </p>
    ),
  },
];
