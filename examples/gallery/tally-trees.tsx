import { BarChart, Figure, Quotation, TextLink } from '@slop2gether/react';
import { CornStreet } from './tally-street';
import { address } from './tally-address';
import { dead, planted, streets, survival } from './tally-tree-data';
import type { Levels } from './tally-types';

function StreetCount() {
  return (
    <Figure
      heading={`All ${planted} street trees planted since 2021, by street`}
      caption={
        'Green trees are alive, bare ones are dead. Counted between 24 and 29 May 2027 and ' +
        'checked again on Mill Rise on 8 June.'
      }
      credit="Count: Dilys Marchbank and four readers"
    >
      <ul className="tally-count" role="list">
        {streets.map((street) => (
          <li key={street.name}>
            <span>{street.name}</span>
            <span>
              {street.planted - street.alive} of {street.planted} dead
            </span>
            <span aria-hidden="true">
              {Array.from({ length: street.planted }, (_, index) => (
                <svg key={index} viewBox="0 0 10 14" data-alive={index < street.alive || undefined}>
                  <path d="M5 14V6M5 9.5 2.6 6.6M5 8.3l2.5-3M5 6V2.4" />
                  <circle cx="5" cy="4.6" r="4.2" />
                </svg>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </Figure>
  );
}

function Survival() {
  return (
    <Figure
      heading="Trees still alive, by who watered them, per cent"
      credit="Source: our count and the council’s planting list"
    >
      <BarChart
        aria-label="Trees still alive, by who watered them"
        items={survival}
        formatValue={(value) => `${value}%`}
      />
    </Figure>
  );
}

export function TreesStory({ section: Heading }: Levels) {
  return (
    <>
      <p>
        On Corn Street you can count them from the top deck of the 4. Thirty-six young trees stand
        along the pavement, each tied to its stake with a rubber strap. In the last week of May,
        thirteen had leaves.
      </p>
      <p id="tally-number" tabIndex={-1}>
        Over six evenings four readers and I walked every street where Marrowby has planted trees
        since the winter of 2021. The council’s list has {planted} of them. We found {planted},
        which is more than the council expected. We also found that {dead} of them, 43 in every
        hundred, are dead.
      </p>
      <Figure
        caption={
          'Corn Street outside numbers 41 to 49. Of these five trees, planted in February 2024, ' +
          'two are alive.'
        }
        credit="Drawing: Dilys Marchbank"
      >
        <CornStreet
          label={
            'Five young trees in front of a terrace. Two are in full leaf. Three are bare, ' +
            'and their stakes lean away from the trunks.'
          }
        />
      </Figure>
      <Heading>Ninety days of water</Heading>
      <p>
        A tree from the nursery arrives with most of its roots cut off. It needs about 50 litres a
        week for two summers until it can look after itself. The town’s contract with Verdel Grounds
        pays for fourteen visits in the first ninety days. After that nobody is asked to come.
      </p>
      <p>
        “We did every visit we were paid for,” says Bertil Quaye, who runs the firm. The delivery
        notes bear that out. Quaye offered the council a second summer in 2023, at £38 a tree. The
        offer is in the file. So is the reply, which thanks him for it.
      </p>
      <p>
        The person who would have made the case is missing too. Marrowby’s tree officer left in
        October 2025. The post has been advertised three times, most recently without the word
        “tree”.
      </p>
      <Heading>The street with the shopping trolley</Heading>
      <p>
        On Almoner’s Row, 29 of 31 trees are alive. Wanda Osei, who is 71, waters seven of them. She
        fills two cans at her kitchen tap, wheels them out in a shopping trolley and stands there
        until the ground has taken it all.
      </p>
      <Quotation attribution={<strong>Wanda Osei, Almoner’s Row</strong>}>
        “If you pour and walk off, it runs into the road. You have to keep it company for a bit.”
      </Quotation>
      <p>
        It was never a scheme. A neighbour tied a luggage label with a first name to each trunk, and
        people started to look after the tree with their name on it. Chapel Hill copied the labels,
        then Fuller Street. On the three streets together, 84 of 96 trees have made it.
      </p>
      <Survival />
      <p>
        Better soil does not explain it. Almoner’s Row and Tanhouse Lane were planted in the same
        week, from the same lorry, with the same field maples. They are 200 metres apart. On
        Tanhouse Lane, where only the contractor came, 16 of 38 are dead.
      </p>
      <Heading>What a dead tree costs</Heading>
      <p>
        Planting one costs £265 with the stake, the pit and the visits. For {dead} trees that comes
        to £46,905. A second summer of water for all {planted} would have cost £15,656.
      </p>
      <p>
        Councillor Ruan Pettifer, who chairs the streets committee, does not dispute the count. “I
        had been told eight or nine in ten were fine. I would like to know who told me,” he says.
        The committee meets on 17 June. Pettifer wants the dead trees replaced in November and a
        second summer written into the contract. Until then, he asks people to adopt the ones
        outside their door.
      </p>
      <p>
        That may be late for this year. The{' '}
        <TextLink href={address('river')}>
          Ense is at its lowest June level since readings began
        </TextLink>
        , and no rain is forecast before the weekend.
      </p>
      <Heading id="tally-streets" tabIndex={-1}>
        Street by street
      </Heading>
      <StreetCount />
      <Heading id="tally-method" tabIndex={-1}>
        How we counted
      </Heading>
      <p>
        We took the council’s planting list for the five winters from 2021/22 to 2025/26 and looked
        at every tree on it. A tree without leaves counted as dead only if the bark, scratched with
        a thumbnail at chest height, was brown and dry underneath. Trees with a few green shoots
        counted as alive. Two people checked each street on different evenings. The list and our
        notes are at the front desk in Tallyman’s Yard for anyone who wants to repeat it.
      </p>
    </>
  );
}
