import { address, type Route } from './ostrey-route';
import {
  fullName,
  materials,
  menders,
  objectById,
  ways,
  type Selection,
} from './ostrey-collection';

export type ViewProps = {
  route: Route;
  embedded: boolean;
  search: (query: string) => void;
  go: (selection: Selection) => void;
};

export const headings = (embedded: boolean) =>
  embedded ? ({ title: 'h3', section: 'h4' } as const) : ({ title: 'h1', section: 'h2' } as const);

export const labelsOf = ({ how, of, by }: Selection) =>
  [how && ways[how].label, of && materials[of], by && menders[by]].filter((label) => !!label);

export function describe(selection: Selection) {
  return [selection.q && `“${selection.q.trim()}”`, ...labelsOf(selection)]
    .filter(Boolean)
    .join(' · ');
}

export function titleOf({ page, id, selection }: Route) {
  const site = 'Mended on Ostrey';
  if (page === 'object') return `${objectById.get(id!)!.name} – ${site}`;
  if (page === 'people') return `People – ${site}`;
  if (page === 'places') return `Places – ${site}`;
  if (page === 'years') return `Years – ${site}`;
  const chosen = describe(selection);
  return chosen ? `${chosen} – ${site}` : site;
}

export const objectLink = (id: string, selection: Selection) => address(id, selection);

export function personLink(person: Parameters<typeof fullName>[0], selection: Selection) {
  return { href: address(`people/${person}`, selection), children: fullName(person) };
}
