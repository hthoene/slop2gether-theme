import { Figure, LineChart } from '@slop2gether/react';
import { HopGarden } from './tally-hops';
import type { Levels, Story } from './tally-types';

const readings = [
  ['12 Apr', 71, 74],
  ['19 Apr', 66, 73],
  ['26 Apr', 62, 71],
  ['3 May', 57, 69],
  ['10 May', 51, 67],
  ['17 May', 46, 64],
  ['24 May', 41, 62],
  ['31 May', 37, 60],
  ['7 Jun', 33, 58],
] as const;

const series = (column: 1 | 2) =>
  readings.map((reading, week) => ({ time: week, label: reading[0], value: reading[column] }));

function RiverStory({ section: Heading }: Levels) {
  return (
    <>
      <p>
        The gauge at Mill Weir read 33 centimetres on Monday morning. In the first week of June it
        usually shows 58. It has not been this low so early since the board was screwed to the wall
        in 2016.
      </p>
      <Figure
        caption="Read every Monday at seven. The average covers the same weeks from 2016 to 2026."
        credit="Source: Mill Weir gauge book"
      >
        <LineChart
          label="The Ense at Mill Weir, centimetres, April to June"
          timeLabel="Week of"
          series={[
            { label: '2027', items: series(1) },
            { label: 'Average', items: series(2) },
          ]}
          min={0}
          max={80}
          formatValue={(value) => `${value}`}
        />
      </Figure>
      <p>
        April and May brought 31 millimetres of rain to Overcrake, about a third of what the valley
        gets in an ordinary spring. The springs above the village still run. The brook that should
        carry their water to the river vanishes into its gravel below the ford.
      </p>
      <Heading>What it means this week</Heading>
      <ul>
        <li>Allotments at Tanhouse may fill cans from the river but not run pumps.</li>
        <li>The angling club has closed the water between the weir and the railway bridge.</li>
        <li>Tap water is not affected. It comes from the borehole at Crake Hill.</li>
      </ul>
      <p>
        Farmers above the weir have agreed to take turns with irrigation, starting tonight. It is
        the first time since 2022, and that year it held for nineteen days.
      </p>
    </>
  );
}

function HopsStory({ section: Heading }: Levels) {
  return (
    <>
      <p>
        You hear the pole before you see who is holding it. It clicks against the wire five metres
        up, slides along, clicks again. With every click a hook has caught its string. Below it
        Lorne Attwater walks backwards down the row, looking at the sky.
      </p>
      <p>
        Overcrake has eleven acres of hops, and each acre wants nearly three thousand strings of
        coconut yarn before the plants can climb. For as long as anyone has written it down, the
        strings have been put up from the ground, with a long pole and a steady neck. Three people
        take 23 days. Next March a machine will do it in four.
      </p>
      <Figure
        caption="The top garden at Overcrake last week. The plants reach the wire around midsummer."
        credit="Drawing: Petra Hale-Winter"
      >
        <HopGarden
          label={
            'Rows of tall poles run towards low hills. Leafy plants climb pairs of strings to ' +
            'a net of wires. Between the rows someone lifts a long pole to hook a string.'
          }
        />
      </Figure>
      <Heading>A neck lasts thirty years</Heading>
      <p>
        Attwater is 58 and learned it at sixteen from an aunt, who had it from the pickers who came
        by train. “She said a neck lasts thirty years. She was out by about ten,” says Attwater, who
        now sleeps sitting up. Nobody under forty has asked to learn.
      </p>
      <p>
        So the farm has ordered a platform that drives between the rows with two people standing on
        it. They will reach the hooks with their hands. The rows have to be a foot wider for it.
        Every fourth one comes out this winter.
      </p>
      <Heading>What happens to the pole</Heading>
      <p>
        There are nine of them in the oast, each cut to its owner’s height. Attwater’s is ash, four
        and a half metres long, with a dark place where the left hand goes. The museum in Marrowby
        has asked for it. “They can have it in March,” says Attwater. “I have 1,900 strings to go.”
      </p>
    </>
  );
}

function ShearingStory() {
  return (
    <>
      <p>
        The gang started at six on Saturday in the big barn at Overcrake and hung up the handpieces
        at three. In between, 212 ewes lost their winter coats. That is one every two and a half
        minutes, breaks included.
      </p>
      <p>
        The wool will not pay for the lunch. At last month’s sale a fleece from the valley fetched
        41 pence, and it costs £1.80 to have it taken off. It has to come off all the same before
        the flies arrive.
      </p>
      <p>
        Part of it is staying here. Two hundred kilos go under the rafters of the new scout hut on
        Chapel Hill, where it keeps the heat in and, the scouts report, the sound of rain out.
      </p>
    </>
  );
}

export const valleyStories: Story[] = [
  {
    id: 'river',
    desk: 'valley',
    title: 'The Ense has never been this low in June',
    summary:
      'The gauge at Mill Weir shows 33 centimetres, 25 below the usual level. Farmers start ' +
      'taking turns with irrigation tonight.',
    writer: 'petra',
    date: '2027-06-08',
    Body: RiverStory,
    related: ['trees', 'hops'],
  },
  {
    id: 'hops',
    desk: 'valley',
    title: 'The last hops in the valley strung from the ground',
    summary:
      'With a pole as long as a van, Lorne Attwater hooks 33,000 strings to a wire each ' +
      'spring. Next year a machine takes over.',
    writer: 'petra',
    date: '2027-06-08',
    picture: () => <HopGarden />,
    Body: HopsStory,
    related: ['shearing', 'river'],
  },
  {
    id: 'shearing',
    desk: 'valley',
    title: '212 sheep, nine hours, 41 pence a fleece',
    summary:
      'Shearing at Overcrake costs four times what the wool brings in. The scouts have found a use for it.',
    writer: 'petra',
    date: '2027-06-07',
    Body: ShearingStory,
    related: ['hops', 'kitchen'],
  },
];
