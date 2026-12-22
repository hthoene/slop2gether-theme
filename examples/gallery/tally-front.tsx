import {
  DataTable,
  FrontPage,
  Prose,
  StoryTeaser,
  TextLink,
  type StoryTeaserProps,
} from '@slop2gether/react';
import { address } from './tally-address';
import { latestEntries, updatedAt } from './tally-convoy';
import { letters } from './tally-letters';
import { writers } from './tally-people';
import { frontAddress } from './tally-route';
import { editions, fullDate, storyById } from './tally-stories';
import type { Levels } from './tally-types';

type Props = { date: string; arrived: number; levels: Levels };

const leadLinks = [
  { href: address('trees/streets'), title: 'How the trees on your street are doing' },
  { href: address('hose'), title: 'Maud Esterling: Somebody has to hold the hose' },
];

const prices = [
  ['Eggs, six', '£2.10', '+10p'],
  ['Early potatoes, kilo', '£2.60', '−40p'],
  ['Asparagus, bundle', '£3.50', 'same'],
  ['Strawberries, 400 g', '£3.20', 'first'],
  ['Trout, each', '£4.80', '+30p'],
];

function Teaser({
  id,
  rank,
  ...rest
}: Pick<StoryTeaserProps, 'rank' | 'related' | 'meta' | 'style'> & {
  id: string;
  headingAs: Levels['section' | 'group'];
}) {
  const { title, summary, picture: Picture } = storyById.get(id)!;
  return (
    <StoryTeaser
      {...rest}
      rank={rank}
      title={title}
      href={address(id)}
      summary={rank === 'brief' ? undefined : summary}
      media={Picture && rank !== 'brief' ? <Picture /> : undefined}
    />
  );
}

function Prices({ levels }: { levels: Levels }) {
  const Heading = levels.section;
  return (
    <section className="tally-prices">
      <Heading>The tally</Heading>
      <p>
        What things cost at Saturday’s market. The paper began in 1868 as a list like this one,
        nailed to the door of the Exchange.
      </p>
      <DataTable caption="Market prices, 5 June, and change from the week before" compact>
        <thead>
          <tr>
            <th scope="col">On the stalls</th>
            <th scope="col" data-numeric>
              Price
            </th>
            <th scope="col" data-numeric>
              Change
            </th>
          </tr>
        </thead>
        <tbody>
          {prices.map(([name, price, change]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td data-numeric>{price}</td>
              <td data-numeric>{change}</td>
            </tr>
          ))}
        </tbody>
      </DataTable>
    </section>
  );
}

/** A long read, readers' voices and the price list. None of them competes with the news above. */
function SlowerPages({ levels }: { levels: Levels }) {
  const Heading = levels.section;
  const hops = storyById.get('hops')!;
  const Picture = hops.picture!;
  return (
    <>
      <article className="tally-long-read">
        <a href={address('hops')} tabIndex={-1} aria-hidden="true">
          <Picture />
        </a>
        <Heading>
          <a href={address('hops')}>{hops.title}</a>
        </Heading>
        <Prose as="div">
          <p>
            You hear the pole before you see who is holding it. It clicks against the wire five
            metres up, slides along, clicks again. With every click a hook has caught its string.
          </p>
          <p>
            Next March a machine will do in four days what takes three people 23.{' '}
            <a href={address('hops')}>Read Petra Hale-Winter’s report from Overcrake</a>
          </p>
        </Prose>
      </article>
      <div className="tally-voices">
        <section>
          <Heading>
            <a href={address('mailbag')}>Letters</a>
          </Heading>
          {letters.map(({ id, text, by }) => (
            <blockquote key={id}>
              <p>{text[0]}</p>
              <footer>
                <TextLink href={address(`mailbag/${id}`)}>{by}</TextLink>
              </footer>
            </blockquote>
          ))}
        </section>
        <Prices levels={levels} />
      </div>
    </>
  );
}

export function Front({ date, arrived, levels }: Props) {
  const { title: Title, section: Heading } = levels;
  const edition = editions.find((item) => item.date === date)!;
  const isToday = date === editions[0].date;
  const other = editions[isToday ? 1 : 0].date;

  function second(id: string) {
    if (id !== 'convoy')
      return <Teaser headingAs={Heading} key={id} id={id} rank={isToday ? 'standard' : 'major'} />;
    return (
      <Teaser
        headingAs={Heading}
        key={id}
        id={id}
        rank="major"
        related={latestEntries(arrived, 3)}
      />
    );
  }

  const briefs = edition.brief.map((id) => (
    <Teaser
      key={id}
      id={id}
      rank={isToday ? 'brief' : 'standard'}
      headingAs={isToday ? levels.group : Heading}
    />
  ));

  return (
    <>
      <div className="tally-date">
        <Title data-title="" tabIndex={-1}>
          {fullDate(date)}
        </Title>
        <p>
          {isToday ? `Updated at ${updatedAt(arrived)}. ` : 'An earlier front page. '}
          <TextLink href={frontAddress(other)}>
            {isToday ? 'Yesterday’s front page' : 'Go to today'}
          </TextLink>
        </p>
      </div>
      <FrontPage
        lead={
          <Teaser
            headingAs={Heading}
            id={edition.lead}
            rank="lead"
            related={isToday ? leadLinks : undefined}
            meta={`By ${writers[storyById.get(edition.lead)!.writer].name}`}
          />
        }
        second={edition.second.map(second)}
        more={
          isToday
            ? [
                <Teaser
                  headingAs={Heading}
                  key="cricket"
                  id="cricket"
                  rank="major"
                  style={{ '--s2g-front-page-share': 1.4 }}
                />,
                <Teaser
                  headingAs={Heading}
                  key="clock"
                  id="clock"
                  rank="standard"
                  style={{ '--s2g-front-page-share': 1.2 }}
                />,
                <section key="brief" className="tally-briefs">
                  <Heading>In brief</Heading>
                  {briefs}
                </section>,
              ]
            : briefs
        }
      />
      {isToday && <SlowerPages levels={levels} />}
    </>
  );
}
