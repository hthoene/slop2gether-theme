import { useRef, useState, type CSSProperties } from 'react';
import {
  ActiveFilters,
  Button,
  EmptyState,
  FacetLinks,
  Highlight,
  SearchField,
  TextLink,
} from '@slop2gether/react';
import { art } from './ostrey-art';
import {
  excerpt,
  find,
  keys,
  materials,
  menders,
  objects,
  ways,
  words,
  type Facet,
  type MendedObject,
  type Selection,
} from './ostrey-collection';
import { Drawing } from './ostrey-drawing';
import { address } from './ostrey-route';
import { describe, headings, labelsOf, type ViewProps } from './ostrey-views';

const facets: { key: Facet; label: string; values: Record<string, string> }[] = [
  {
    key: 'how',
    label: 'How it was mended',
    values: Object.fromEntries(keys(ways).map((way) => [way, ways[way].label])),
  },
  { key: 'of', label: 'Made of', values: materials },
  { key: 'by', label: 'Mended by', values: menders },
];

function Facets({ selection }: { selection: Selection }) {
  return facets.map(({ key, label, values }) => (
    <FacetLinks
      key={key}
      label={label}
      items={keys(values).map((value) => {
        const current = selection[key] === value;
        const chosen = { ...selection, [key]: value } as Selection;
        return {
          label: values[value],
          count: find(chosen).length,
          current,
          href: address('', current ? { ...selection, [key]: undefined } : chosen),
        };
      })}
    />
  ));
}

type ShelfProps = { items: readonly MendedObject[]; selection: Selection };

function Shelf({ items, selection }: ShelfProps) {
  const query = words(selection.q);
  const tallest = Math.max(...items.map(({ id }) => art[id].frame[3])) + 4;
  // Five fit side by side. Six stand in two rows of three, so none is left alone.
  const share = items.length % 5 === 1 && items.length > 1 ? '26%' : '0%';
  const sizes = { '--ostrey-shelf': `${tallest}px`, '--ostrey-share': share } as CSSProperties;
  return (
    <ul className="ostrey-shelf" style={sizes}>
      {items.map((object) => {
        const { id, name, line } = object;
        const found = excerpt(object, selection.q);
        const text = (content: string) => (
          <Highlight query={query} ignoreAccents>
            {content}
          </Highlight>
        );
        return (
          <li
            key={id}
            data-object={id}
            style={{ '--ostrey-width': `${art[id].frame[2]}px` } as CSSProperties}
          >
            <a href={address(id, selection)}>
              <Drawing id={id} />
              <strong>{text(name)}</strong>
            </a>
            <p>{text(line)}</p>
            {found && <p className="ostrey-found">{text(found)}</p>}
          </li>
        );
      })}
    </ul>
  );
}

function NoMatches({ selection, heading }: { selection: Selection; heading: 'h2' | 'h4' }) {
  const wider = selection.q ? find({ q: selection.q }).length : 0;
  const filters = labelsOf(selection).join(' or ');
  return (
    <EmptyState
      headingAs={heading}
      heading={`Nothing here for ${describe(selection)}`}
      description={
        wider
          ? `The word does turn up elsewhere, outside of ${filters}.`
          : 'Search looks through names, stories, people, places and years. Try a material or a surname.'
      }
      action={
        wider ? (
          <TextLink href={address('', { q: selection.q })}>
            {`Show ${wider === 1 ? 'the one match' : `all ${wider} matches`} for “${selection.q}”`}
          </TextLink>
        ) : (
          <TextLink href={address('')}>{`Show all ${objects.length} objects`}</TextLink>
        )
      }
    />
  );
}

export function Shelves({ route, embedded, search, go }: ViewProps) {
  const { selection } = route;
  const { title: Title, section: Heading } = headings(embedded);
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const matches = find(selection);
  const chosen = describe(selection);
  const active = facets.flatMap(({ key, values }) => {
    const value = selection[key];
    return value ? [{ id: key, label: values[value] }] : [];
  });

  return (
    <>
      <div className="ostrey-opening">
        <Title data-title="" tabIndex={-1}>
          The next shop was a boat away
        </Title>
        <p>
          So on Ostrey things were mended. These {objects.length} were in daily use when they broke,
          and went back to it afterwards. In every drawing <em>the red part is the repair</em>.
        </p>
      </div>
      <div className="ostrey-finder" data-open={open || undefined}>
        <SearchField
          ref={field}
          aria-label="Search the collection"
          placeholder="Try copper, Edith or 1912"
          value={selection.q}
          onChange={(event) => search(event.target.value)}
        />
        <Button aria-expanded={open} onClick={() => setOpen(!open)}>
          Filter
        </Button>
        <div className="ostrey-facets">
          <Facets selection={selection} />
        </div>
        <div className="ostrey-count">
          <p role="status">
            {chosen
              ? `${matches.length} of ${objects.length} for ${chosen}`
              : `All ${objects.length}, by the way they were mended`}
          </p>
          <ActiveFilters
            aria-label="Active filters"
            filters={active}
            emptyFocusRef={field}
            onRemove={(id) => go({ ...selection, [id]: undefined })}
          />
        </div>
      </div>
      {matches.length === 0 && <NoMatches selection={selection} heading={Heading} />}
      {keys(ways).map((way) => {
        const items = matches.filter(({ how }) => how === way);
        if (!items.length) return null;
        return (
          <section key={way} className="ostrey-way" aria-labelledby={`ostrey-way-${way}`}>
            <div>
              <Heading id={`ostrey-way-${way}`}>{ways[way].label}</Heading>
              <p>{ways[way].text}</p>
            </div>
            <Shelf items={items} selection={selection} />
          </section>
        );
      })}
    </>
  );
}
