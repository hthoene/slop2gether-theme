import { address } from './tally-address';
import { TextLink } from '@slop2gether/react';
import type { Levels, Story } from './tally-types';

export const letters = [
  {
    id: 'field',
    heading: 'About Station Field',
    text: [
      'I wrote one of the 1,904. It took me an evening and I am glad of the result. But the ' +
        'lights on that field have been out since November, and I cross it at half past four in ' +
        'the morning with a torch in my teeth.',
      'Charge us or do not charge us. Please mend the lights.',
    ],
    by: 'Marek Tollan, Foundry Way',
  },
  {
    id: 'clock',
    heading: 'Ten past four',
    text: [
      'My husband proposed to me under the Exchange clock in 2021. It was a quarter to nine ' +
        'and raining. In every photograph it is ten past four and we look as if we had all ' +
        'afternoon.',
      'I shall be there on Friday. I am not sure I shall clap.',
    ],
    by: 'Sunniva Pike, Chapel Hill',
  },
  {
    id: 'parrot',
    heading: 'The parrot',
    text: ['It is not mine, but it was right about the doors.'],
    by: 'Kevin Aldous, driver, route 9',
  },
];

function LettersPage({ section: Heading }: Levels) {
  return (
    <>
      {letters.map(({ id, heading, text, by }) => (
        <section key={id} id={`tally-${id}`} tabIndex={-1} className="tally-letter">
          <Heading>{heading}</Heading>
          {text.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>{by}</p>
        </section>
      ))}
    </>
  );
}

function HoseColumn() {
  return (
    <>
      <p>
        Nobody killed the trees on Corn Street. I have read the file and it is full of decent people
        doing their part. The nursery delivered. The contractor came fourteen times. The officer
        wrote a memo, then left. The committee noted it.
      </p>
      <p>
        We are good in this town at the day with the spade. There is a photograph of it in the
        council lobby: five councillors, one sapling, a ribbon. I know the tree. It stood on
        Exchange Square and has been dead since the summer after.
      </p>
      <p>
        What we have no photograph of is the second July, when somebody has to hold the hose for ten
        minutes and nothing happens. It is dull. It cannot be opened by anyone. On Almoner’s Row
        they do it because there is a name on a luggage label and it would be embarrassing.
      </p>
      <p>
        So put that in the contract. Not only the litres. Put down a name. Then print the list and
        hang it in the lobby, next to the ribbon.
      </p>
      <p>
        The count behind this column is{' '}
        <TextLink href={address('trees')}>here, street by street</TextLink>.
      </p>
    </>
  );
}

export const letterStories: Story[] = [
  {
    id: 'hose',
    desk: 'letters',
    title: 'Somebody has to hold the hose',
    summary:
      'We are good at the day with the spade. Trees die in the second July, when nobody is ' +
      'taking photographs.',
    writer: 'maud',
    date: '2027-06-08',
    Body: HoseColumn,
    related: ['trees', 'mailbag'],
  },
  {
    id: 'mailbag',
    desk: 'letters',
    title: 'Torches, a proposal and a parrot',
    summary: 'Three letters from readers, on the field, the clock and the bird.',
    writer: 'maud',
    date: '2027-06-08',
    Body: LettersPage,
    related: ['parking', 'clock', 'parrot'],
  },
];
