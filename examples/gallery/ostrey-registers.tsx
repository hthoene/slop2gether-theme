import { TextLink } from '@slop2gether/react';
import {
  fullName,
  keys,
  objects,
  people,
  places,
  type MendedObject,
  type Person,
  type Selection,
} from './ostrey-collection';
import { Drawing } from './ostrey-drawing';
import { address } from './ostrey-route';
import { headings, type ViewProps } from './ostrey-views';

type LinksProps = { items: readonly MendedObject[]; selection: Selection };

function ObjectLinks({ items, selection }: LinksProps) {
  return (
    <ul>
      {items.map(({ id, name }) => (
        <li key={id}>
          <TextLink href={address(id, selection)}>{name}</TextLink>
        </li>
      ))}
    </ul>
  );
}

function Opening({ embedded, title, text }: { embedded: boolean; title: string; text: string }) {
  const { title: Title } = headings(embedded);
  return (
    <div className="ostrey-opening">
      <Title data-title="" tabIndex={-1}>
        {title}
      </Title>
      <p>{text}</p>
    </div>
  );
}

function PersonEntry({ person, selection }: { person: Person; selection: Selection }) {
  const [surname, first, text] = people[person];
  const mended = objects.filter(({ mender }) => mender === person);
  const others = objects.filter((object) => object.others.includes(person));
  return (
    <li>
      <p id={`ostrey-${person}`} tabIndex={-1}>
        <strong>{surname}</strong>, {first}
      </p>
      <p>{text}</p>
      {mended.length > 0 && (
        <div>
          <span>Mended</span>
          <ObjectLinks items={mended} selection={selection} />
        </div>
      )}
      {others.length > 0 && (
        <div>
          <span>Part of</span>
          <ObjectLinks items={others} selection={selection} />
        </div>
      )}
    </li>
  );
}

export function People({ route: { selection }, embedded }: ViewProps) {
  const { section: Letter } = headings(embedded);
  const sorted = keys(people).sort((a, b) =>
    people[a].slice(0, 2).join(' ').localeCompare(people[b].slice(0, 2).join(' ')),
  );
  const letters = [...new Set(sorted.map((person) => people[person][0][0]))];
  return (
    <>
      <Opening
        embedded={embedded}
        title="People"
        text={
          'Everyone who mended something, broke it or could not do without it. ' +
          'On an island this size they keep turning up in each other’s stories.'
        }
      />
      <div className="ostrey-people">
        {letters.map((letter) => (
          <section key={letter} aria-label={letter}>
            <Letter>{letter}</Letter>
            <ul>
              {sorted
                .filter((person) => people[person][0].startsWith(letter))
                .map((person) => (
                  <PersonEntry key={person} person={person} selection={selection} />
                ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

function IslandMap({ selection }: { selection: Selection }) {
  return (
    <svg className="ostrey-map" viewBox="16 4 296 232" role="group" aria-label="Map of Ostrey">
      <path
        className="ostrey-land"
        d={
          'M30 66Q22 50 40 48Q58 50 74 58Q92 40 118 34Q150 20 176 34Q196 44 206 66Q226 78 230 104' +
          'Q234 128 216 142Q214 164 198 176Q170 196 132 192Q96 200 72 182Q48 170 54 142Q66 116 54 96Q40 82 30 66Z'
        }
      />
      <path className="ostrey-land" d="M246 190Q256 178 272 184Q286 192 278 206Q262 214 250 206Z" />
      <path className="ostrey-sands" d="M210 160Q226 180 248 194" />
      {keys(places).map((place) => {
        const { name, at } = places[place];
        const [x, y, side] = at;
        const count = objects.filter((object) => object.place === place).length;
        return (
          <a key={place} href={address(`places/${place}`, selection)}>
            <circle cx={x} cy={y} r={3 + Math.sqrt(count) * 1.6} />
            <text
              x={side === 'right' ? x + 14 : x}
              y={y + { right: 4.5, above: -14, below: 30 }[side]}
              textAnchor={side === 'right' ? 'start' : 'middle'}
            >
              {name}
            </text>
          </a>
        );
      })}
    </svg>
  );
}

export function Places({ route: { selection }, embedded }: ViewProps) {
  const { section: Name } = headings(embedded);
  return (
    <>
      <Opening
        embedded={embedded}
        title="Places"
        text={
          'Ostrey is nine kilometres long. A larger dot means more repairs, ' +
          'and the largest is where the shop was.'
        }
      />
      <div className="ostrey-places">
        <IslandMap selection={selection} />
        <ul>
          {keys(places).map((place) => (
            <li key={place}>
              <Name id={`ostrey-${place}`} tabIndex={-1}>
                {places[place].name}
              </Name>
              <p>{places[place].text}</p>
              <ObjectLinks
                items={objects.filter((object) => object.place === place)}
                selection={selection}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export function Years({ route: { selection }, embedded }: ViewProps) {
  const sorted = [...objects].sort((a, b) => a.mended - b.mended);
  return (
    <>
      <Opening
        embedded={embedded}
        title="Years"
        text={
          'In the order they were mended. Some repairs took an hour. ' +
          'Others had to wait for the tinker, the spring or the right mood.'
        }
      />
      <ol className="ostrey-years">
        {sorted.map(({ id, name, line, broke, mended, mender }) => (
          <li key={id}>
            <time>{mended}</time>
            <Drawing id={id} />
            <div>
              <TextLink href={address(id, selection)}>{name}</TextLink>
              <p>
                {line}, {fullName(mender)}
              </p>
            </div>
            <span>
              {mended > broke &&
                `Waited ${mended - broke} ${mended - broke > 1 ? 'years' : 'year'}`}
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
