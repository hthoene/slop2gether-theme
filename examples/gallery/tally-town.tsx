import { Figure, TextLink } from '@slop2gether/react';
import { ExchangeClock } from './tally-clock';
import { address } from './tally-address';
import type { Levels, Story } from './tally-types';

function ClockStory() {
  return (
    <>
      <p>
        For seven years and seven months it has been ten past four in Exchange Square. On Friday at
        noon Hal Brandreth will climb the ladder, give the pendulum a push and end the longest
        afternoon in the history of the town.
      </p>
      <Figure
        caption="The dial and the going train in the workshop on Foundry Way. The green wheel is new."
        credit="Drawing: Owen Tasker"
      >
        <ExchangeClock
          label={
            'A round clock dial leans against a workshop wall. Its hands show ten past four. ' +
            'Beside it stands a frame with four brass wheels, one of them green.'
          }
        />
      </Figure>
      <p>
        Brandreth fitted gas boilers for forty years and had never opened a clock. The town council
        had been quoted £18,400. Brandreth asked for the key, a bench and no deadline. The fault
        turned out to be a wheel with 64 teeth, three of them missing. A friend with a milling
        machine cut a new one for the price of a crate of beer.
      </p>
      <p>
        One decision was left. The Exchange clock always ran four minutes fast, so that hop buyers
        would not miss the 5.12 to the coast. There are no buyers now and the train goes at 5.26.
        The council took a vote. It will be four minutes fast.
      </p>
    </>
  );
}

function ParkingStory({ section: Heading }: Levels) {
  return (
    <>
      <p>
        Parking at Station Field stays free. The town council voted 11 to 3 on Monday evening to
        drop the charge of £2.40 a day that was to start in September. Before the vote the clerk
        needed two trips to carry in the objections. There were 1,904 of them.
      </p>
      <p>
        Marrowby has 11,400 people. No planning matter has ever drawn more than 300 letters, and
        that one was about a mast.
      </p>
      <Heading>Who parks there</Heading>
      <p>
        The council had counted cars at eleven in the morning and concluded that commuters were
        filling the field. Objectors counted at six. They found the cars of the early shift at the
        bakery, the care home and the dairy, for whom the first bus comes an hour too late.
      </p>
      <p>
        “I start at five. I would have paid £48 a month to go to work,” Ines Dufort, who bakes the
        rolls that the councillors had in front of them, told the meeting. Several stopped eating.
      </p>
      <Heading>What happens to the money</Heading>
      <p>
        The charge was meant to bring in £61,000 a year for lights and drains on the field itself.
        That gap is still there. The streets committee will look for it on 17 June. One proposal is
        to let the Sunday market use the field for rent, another is to leave the drains as they are.
      </p>
      <p>
        Councillor Ruan Pettifer, who brought the plan in and voted against it in the end, called
        the evening expensive and correct.
      </p>
    </>
  );
}

function KitchenStory() {
  return (
    <>
      <p>
        From today, lunch for 340 children at Ensedale School is cooked a mile away. An inspector
        shut the school’s kitchen on Friday because the extractor over the stoves no longer draws. A
        new one has to be built to measure and is due at the end of August.
      </p>
      <p>
        Chapel Hill Primary is sharing its stoves until then. Its own children eat at half past
        eleven. At noon the food for Ensedale leaves in insulated boxes, in the minibus of the
        swimming club, which nobody needs at that hour.
      </p>
      <p>
        The menu has shrunk to what survives twelve minutes on the road. Chips do not. Head cook Pru
        Lanyon tested nine dishes on Saturday with a stopwatch and her nephews. Lasagne won.
      </p>
      <p>
        Parents do not have to order again or pay more. Children with allergies get their meals in a
        named box. The number to ring is on the letter that came home yesterday.
      </p>
    </>
  );
}

export const townStories: Story[] = [
  {
    id: 'clock',
    desk: 'town',
    title: 'The Exchange clock goes again on Friday, four minutes fast as ever',
    summary:
      'A retired gas fitter found the fault: three missing teeth. The council voted on what ' +
      'time it should show.',
    writer: 'owen',
    date: '2027-06-08',
    picture: () => <ExchangeClock />,
    Body: ClockStory,
    related: ['convoy', 'parking'],
  },
  {
    id: 'parking',
    desk: 'town',
    title: '1,904 letters keep Station Field free of charge',
    summary:
      'The council drops its plan for £2.40 a day by 11 votes to 3. Early shift workers had ' +
      'counted the cars again, five hours before the council did.',
    writer: 'dilys',
    date: '2027-06-07',
    corrections: [
      {
        kind: 'clarification',
        date: '2027-06-08',
        time: '09.15',
        text:
          'Ines Dufort’s £48 a month is for 20 working days. Our first version did not say so, ' +
          'and three readers worked it out for 30.',
      },
    ],
    Body: ParkingStory,
    related: ['mailbag', 'trees'],
  },
  {
    id: 'kitchen',
    desk: 'town',
    title: 'Two schools, one kitchen and a minibus full of lasagne',
    summary:
      'Ensedale’s stoves are shut until August. Lunch for 340 children now comes from Chapel Hill.',
    writer: 'owen',
    date: '2027-06-07',
    Body: KitchenStory,
    related: ['parking', 'shearing'],
  },
  {
    id: 'library',
    desk: 'town',
    short: true,
    title: 'Library opens on Sundays from July, without heating',
    summary:
      'From 4 July the library on Chapel Hill is open on Sundays from one to five. Eleven ' +
      'volunteers have signed up for the desk.',
    writer: 'jonah',
    date: '2027-06-08',
    Body: () => (
      <p>
        The council pays for the lights and nothing else, so the boiler stays off. The volunteers
        will look at the matter again in October and have already asked for blankets.
      </p>
    ),
  },
  {
    id: 'bus',
    desk: 'town',
    short: true,
    title: 'Last bus from Crake Hill now leaves at 22.10',
    summary:
      'The last number 9 of the evening leaves Crake Hill 25 minutes later from Monday 14 ' +
      'June. It then meets the late train.',
    writer: 'owen',
    date: '2027-06-08',
    Body: () => (
      <p>
        Hospital staff had asked for it since the shifts changed in January. The 21.45 no longer
        runs. Today’s delays on the 9 have another cause, a{' '}
        <TextLink href={address('convoy')}>transformer the length of five buses</TextLink>.
      </p>
    ),
  },
  {
    id: 'parrot',
    desk: 'town',
    short: true,
    title: 'Grey parrot at the bus station answers to Kevin',
    summary:
      'A grey parrot has been sitting on the departure board at the bus station since ' +
      'Saturday. It says “Kevin” and “mind the doors”.',
    writer: 'jonah',
    date: '2027-06-07',
    Body: () => (
      <p>
        It takes grapes but no advice. If you are missing it, or if you are Kevin, ring the front
        desk. The vet on Fuller Street has a cage ready.
      </p>
    ),
  },
  {
    id: 'tuba',
    desk: 'town',
    short: true,
    title: 'Brass band asks for the return of a tuba',
    summary:
      'The Marrowby Silver Band left a tuba on the 9 on Thursday evening. The case is black, ' +
      'dented and about the size of a ten-year-old.',
    writer: 'jonah',
    date: '2027-06-07',
    Body: () => (
      <p>
        The band plays at the Exchange on Friday, when the clock is started. It has asked the bus
        company, the police and every pub on the route. The player is using a borrowed one that is
        flat.
      </p>
    ),
  },
];
