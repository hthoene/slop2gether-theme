import {
  Breadcrumbs,
  DescriptionList,
  PreviousNext,
  Prose,
  RelatedReading,
  TextLink,
} from '@slop2gether/react';
import { find, materials, objectById, places, ways, type Selection } from './ostrey-collection';
import { Drawing } from './ostrey-drawing';
import { address } from './ostrey-route';
import { describe, headings, personLink, type ViewProps } from './ostrey-views';

function waited(broke: number, mended: number) {
  const years = mended - broke;
  if (!years) return `${mended}, the year it broke`;
  return `${mended}, ${years === 1 ? 'a year' : `${years} years`} after it broke`;
}

function Facts({ id, selection }: { id: string; selection: Selection }) {
  const { how, of, broke, mended, mender, others, place, size, given } = objectById.get(id)!;
  const companions = others.map((person, index) => (
    <span key={person}>
      {index > 0 && ', '}
      <TextLink {...personLink(person, selection)} />
    </span>
  ));
  return (
    <DescriptionList
      style={{ '--s2g-description-list-label-width': '6.5rem' }}
      items={[
        { id: 'mended', label: 'Mended', value: waited(broke, mended) },
        { id: 'by', label: 'By', value: <TextLink {...personLink(mender, selection)} /> },
        ...(others.length ? [{ id: 'others', label: 'In the story', value: companions }] : []),
        {
          id: 'place',
          label: 'Place',
          value: (
            <TextLink href={address(`places/${place}`, selection)}>{places[place].name}</TextLink>
          ),
        },
        {
          id: 'how',
          label: 'Repair',
          value: <TextLink href={address('', { q: '', how })}>{ways[how].label}</TextLink>,
        },
        {
          id: 'of',
          label: 'Made of',
          value: <TextLink href={address('', { q: '', of })}>{materials[of]}</TextLink>,
        },
        { id: 'size', label: 'Size', value: size },
        { id: 'given', label: 'How it got here', value: given },
      ]}
    />
  );
}

function Neighbours({ id, selection }: { id: string; selection: Selection }) {
  const matches = find(selection);
  const index = matches.findIndex((match) => match.id === id);
  const chosen = describe(selection);
  if (index < 0) {
    return (
      <p className="ostrey-outside">
        This one is not among the results for {chosen}.{' '}
        <TextLink className="ostrey-return" href={address('', selection)}>
          Back to the {matches.length} that are
        </TextLink>
      </p>
    );
  }
  const link = (target: number) =>
    matches[target] && {
      href: address(matches[target].id, selection),
      title: matches[target].name,
    };
  return (
    <PreviousNext
      aria-label={chosen ? `Results for ${chosen}` : 'Collection'}
      position={`${index + 1} of ${matches.length}${chosen && ` for ${chosen}`}`}
      previous={link(index - 1)}
      next={link(index + 1)}
    />
  );
}

export function ObjectPage({ route: { id = '', selection }, embedded }: ViewProps) {
  const { name, line, story, related } = objectById.get(id)!;
  const { title: Title, section } = headings(embedded);
  const chosen = describe(selection);
  return (
    <article className="ostrey-object">
      <Breadcrumbs
        aria-label="Breadcrumb"
        parents={[
          {
            label: chosen ? `${find(selection).length} for ${chosen}` : 'Collection',
            href: address('', selection),
            className: 'ostrey-return',
          },
        ]}
        current={name}
      />
      <Title data-title="" tabIndex={-1}>
        {name}
      </Title>
      <p className="ostrey-line">{line}</p>
      <div className="ostrey-columns">
        <div>
          <div className="ostrey-plate">
            <Drawing id={id} label={`Drawing of ${name}. In red: ${line}`} />
          </div>
          <Prose as="div">
            {story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Prose>
        </div>
        <div>
          <Facts id={id} selection={selection} />
          <RelatedReading
            heading="Connected things"
            headingAs={section}
            items={related.map(([target, why]) => ({
              href: address(target, selection),
              title: objectById.get(target)!.name,
              summary: why,
              image: <Drawing id={target} />,
            }))}
          />
        </div>
      </div>
      <Neighbours id={id} selection={selection} />
    </article>
  );
}
