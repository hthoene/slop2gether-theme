import {
  EmptyState,
  FacetLinks,
  Highlight,
  MagazineIndex,
  PersonProfile,
  SearchField,
  StoryTeaser,
  TextLink,
} from '@slop2gether/react';
import { address } from './tally-address';
import { StoryCorrection } from './tally-article';
import { desks, writers, type Desk, type Writer } from './tally-people';
import { archiveAddress, frontAddress, type Selection } from './tally-route';
import { dayOf, fullDate, stories } from './tally-stories';
import type { Levels, Story } from './tally-types';

const teaser = ({ id, title, summary, date }: Story) => ({
  title,
  href: address(id),
  summary,
  meta: dayOf(date),
});

export function DeskPage({ id, levels }: { id: Desk; levels: Levels }) {
  const { title: Title, section: Heading } = levels;
  const own = stories.filter(({ desk }) => desk === id);
  const [lead, ...others] = own.filter(({ date }) => date === own[0].date);
  const earlier = own.filter(({ date }) => date !== lead.date);
  const Picture = lead.picture;
  return (
    <>
      <div className="tally-opening">
        <Title data-title="" tabIndex={-1}>
          {desks[id].name}
        </Title>
        <p>{desks[id].about}</p>
      </div>
      <MagazineIndex
        headingAs={levels.section}
        lead={teaser(lead)}
        leadMedia={Picture && <Picture />}
        stories={others.map(teaser)}
      />
      {earlier.length > 0 && (
        <section className="tally-earlier">
          <Heading>{fullDate(earlier[0].date)}</Heading>
          <div>
            {earlier.map(({ id, title, summary }) => (
              <StoryTeaser
                key={id}
                headingAs={levels.group}
                title={title}
                href={address(id)}
                summary={summary}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function WriterPage({ id, levels }: { id: Writer; levels: Levels }) {
  const { name, job, about, ask } = writers[id];
  const own = stories.filter(({ writer }) => writer === id);
  const Heading = levels.section;
  return (
    <div className="tally-writer">
      <div>
        <PersonProfile
          name={
            <span data-title="" tabIndex={-1}>
              {name}
            </span>
          }
          headingAs={levels.title}
          jobTitle={job}
        >
          {about}
        </PersonProfile>
        <p>
          {ask}{' '}
          <TextLink href={`mailto:${id}@marrowbytally.example`}>
            {id}@marrowbytally.example
          </TextLink>
        </p>
      </div>
      <section>
        <Heading>{own.length === 1 ? 'Latest story' : `Latest ${own.length} stories`}</Heading>
        {own.map((story) => (
          <StoryTeaser
            key={story.id}
            headingAs={levels.group}
            title={story.title}
            href={address(story.id)}
            summary={story.summary}
            meta={dayOf(story.date)}
          />
        ))}
      </section>
    </div>
  );
}

function matches({ title, summary, writer }: Story, q: string) {
  const text = `${title} ${summary} ${writers[writer].name}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

type ArchiveProps = {
  selection: Selection;
  levels: Levels;
  search: (selection: Selection) => void;
};

export function Archive({ selection, levels, search }: ArchiveProps) {
  const { title: Title, section: Heading } = levels;
  const { q, desk } = selection;
  const found = stories.filter((story) => matches(story, q.trim()));
  const shown = found.filter((story) => !desk || story.desk === desk);
  const days = [...new Set(shown.map(({ date }) => date))];
  return (
    <>
      <div className="tally-opening">
        <Title data-title="" tabIndex={-1}>
          Archive
        </Title>
        <SearchField
          aria-label="Search headlines, summaries and writers"
          placeholder="Try hops, council or Jonah"
          value={q}
          onChange={(event) => search({ ...selection, q: event.target.value })}
        />
        <FacetLinks
          label="Section"
          style={{ '--s2g-facet-links-label-width': '4.5rem' }}
          items={(Object.keys(desks) as Desk[]).map((id) => ({
            label: desks[id].name,
            count: found.filter((story) => story.desk === id).length,
            current: id === desk,
            href: archiveAddress({ q, desk: id === desk ? undefined : id }),
          }))}
        />
        <p role="status">
          {shown.length === 1 ? '1 story' : `${shown.length} stories`}
          {q.trim() && ` for “${q.trim()}”`}
        </p>
      </div>
      {!shown.length && (
        <EmptyState
          headingAs={Heading}
          heading="No story matches"
          description="The search covers headlines, summaries and writers of these two days."
          action={
            <TextLink href={archiveAddress({ q: '' })}>Show all {stories.length} stories</TextLink>
          }
        />
      )}
      {days.map((day) => (
        <section key={day} className="tally-day">
          <div>
            <Heading>{fullDate(day)}</Heading>
            <TextLink href={frontAddress(day)}>Front page of that day</TextLink>
          </div>
          <ul role="list">
            {shown
              .filter(({ date }) => date === day)
              .map(({ id, title, summary, writer }) => (
                <li key={id}>
                  <TextLink href={address(id)}>
                    <Highlight query={q}>{title}</Highlight>
                  </TextLink>
                  <p>
                    <Highlight query={q}>{summary}</Highlight>{' '}
                    <span>
                      <Highlight query={q}>{writers[writer].name}</Highlight>
                    </span>
                  </p>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}

export function CorrectionsPage({ levels }: { levels: Levels }) {
  const { title: Title } = levels;
  const all = stories
    .flatMap(({ id, title, corrections = [] }) =>
      corrections.map((correction) => ({ correction, link: { href: address(id), title } })),
    )
    .sort((a, b) => b.correction.time.localeCompare(a.correction.time));
  return (
    <div className="tally-corrections">
      <div className="tally-opening">
        <Title data-title="" tabIndex={-1}>
          Corrections
        </Title>
        <p>
          When we get something wrong, we change the story and say so in it. Every change of fact is
          also listed here. Spelling is corrected without a note. If you find a mistake, write to{' '}
          <TextLink href="mailto:maud@marrowbytally.example">maud@marrowbytally.example</TextLink>.
        </p>
      </div>
      {all.map(({ correction, link }) => (
        <StoryCorrection key={link.href} correction={correction} link={link} />
      ))}
    </div>
  );
}
