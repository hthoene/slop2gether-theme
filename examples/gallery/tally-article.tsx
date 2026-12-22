import {
  ArticleHeader,
  Button,
  CorrectionNote,
  PreviousNext,
  Prose,
  RelatedReading,
  TextLink,
} from '@slop2gether/react';
import { PrintCopy, usePrinting } from './print-copy';
import { address } from './tally-address';
import { ConvoyReport, updatedAt } from './tally-convoy';
import { desks, writers } from './tally-people';
import { dayOf, editions, storyById } from './tally-stories';
import type { Correction, Levels, Story } from './tally-types';

export function StoryCorrection({
  correction,
  link,
}: {
  correction: Correction;
  link?: { href: string; title: string };
}) {
  const { kind, date, time, text } = correction;
  return (
    <CorrectionNote
      kind={kind}
      dateTime={`${date}T${time.replace('.', ':')}+01:00`}
      dateLabel={`${dayOf(date)}, ${time}`}
      link={link}
    >
      {text}
    </CorrectionNote>
  );
}

function Opening({ story, as, updated }: { story: Story; as: Levels['title']; updated?: string }) {
  const date = dayOf(story.date);
  return (
    <ArticleHeader
      headingAs={as}
      heading={
        <span data-title="" tabIndex={-1}>
          {story.title}
        </span>
      }
      intro={story.summary}
      byline={
        <>
          By{' '}
          <TextLink rel="author" href={address(`by/${story.writer}`)}>
            {writers[story.writer].name}
          </TextLink>
        </>
      }
      dateTime={story.date}
      dateLabel={updated ? `${date}, updated at ${updated}` : date}
    />
  );
}

function Corrections({ story }: { story: Story }) {
  return story.corrections?.map((correction) => (
    <StoryCorrection
      key={correction.time}
      correction={correction}
      link={
        correction.part
          ? {
              href: address(`${story.id}/${correction.part}`),
              title: 'Go to the corrected paragraph',
            }
          : undefined
      }
    />
  ));
}

function NextBrief({ story }: { story: Story }) {
  const { brief } = editions.find(({ date }) => date === story.date)!;
  const index = brief.indexOf(story.id);
  const link = (id?: string) => id && { href: address(id), title: storyById.get(id)!.title };
  return (
    <PreviousNext
      aria-label="In brief"
      position={`${index + 1} of ${brief.length} in brief, ${dayOf(story.date)}`}
      previous={link(brief[index - 1]) || undefined}
      next={link(brief[index + 1]) || undefined}
    />
  );
}

type Props = { id: string; arrived: number; levels: Levels; embedded: boolean };

export function Article({ id, arrived, levels, embedded }: Props) {
  const story = storyById.get(id)!;
  const { Body, short, related = [], writer } = story;
  const { printing, print } = usePrinting(!embedded);
  const live = id === 'convoy';
  const updated = live ? updatedAt(arrived) : undefined;
  return (
    <article className="tally-article" data-short={short}>
      <Opening story={story} as={levels.title} updated={updated} />
      <Corrections story={story} />
      {live ? (
        <ConvoyReport arrived={arrived} levels={levels} />
      ) : (
        <Prose as="div">
          <Body {...levels} />
        </Prose>
      )}
      <div className="tally-end">
        <p>
          <TextLink href={address(`by/${writer}`)}>More by {writers[writer].name}</TextLink> or from{' '}
          <TextLink href={address(story.desk)}>{desks[story.desk].name}</TextLink>
        </p>
        {!short && <Button onClick={print}>Print this article</Button>}
      </div>
      {short ? (
        <NextBrief story={story} />
      ) : (
        <RelatedReading
          heading="Read next"
          headingAs={levels.section}
          items={related.map((other) => {
            const { title, summary, picture: Picture } = storyById.get(other)!;
            return { href: address(other), title, summary, image: Picture && <Picture /> };
          })}
        />
      )}
      {printing && (
        <PrintCopy>
          <div className="tally tally-print">
            <p>The Marrowby Tally</p>
            <Opening story={story} as="h1" updated={updated} />
            <Corrections story={story} />
            {live ? (
              <ConvoyReport
                arrived={arrived}
                levels={{ title: 'h1', section: 'h2', group: 'h3' }}
              />
            ) : (
              <Prose as="div">
                <Body title="h1" section="h2" group="h3" />
              </Prose>
            )}
          </div>
        </PrintCopy>
      )}
    </article>
  );
}
