import { SiteFooter, SiteHeader } from '@slop2gether/react';
import { ObjectPage } from './ostrey-object';
import { People, Places, Years } from './ostrey-registers';
import { address, useRoute, type Page } from './ostrey-route';
import { Shelves } from './ostrey-shelves';
import { ostreyStyles } from './ostrey-styles';
import { titleOf } from './ostrey-views';

const views = {
  collection: Shelves,
  object: ObjectPage,
  people: People,
  places: Places,
  years: Years,
};

const pages: [Page, path: string, label: string][] = [
  ['collection', '', 'Collection'],
  ['people', 'people', 'People'],
  ['places', 'places', 'Places'],
  ['years', 'years', 'Years'],
];

export function OstreyWebsite({ embedded = false }: { embedded?: boolean }) {
  const { website, route, leave, search, go } = useRoute(titleOf, embedded);
  const View = views[route.page];
  const Content = embedded ? 'div' : 'main';
  return (
    <div ref={website} className="ostrey" onClickCapture={(event) => leave(event.target)}>
      <style>{ostreyStyles}</style>
      <SiteHeader
        brand={{
          href: address(''),
          label: (
            <span className="ostrey-brand">
              <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                <circle cx="13" cy="13" r="11.5" stroke="currentColor" strokeWidth="2" />
                <path d="M15 2 11 9l4 6-5 9" stroke="currentColor" strokeWidth="1.5" />
                <path className="ostrey-m" d="M8 8h10M8 17h10" />
              </svg>
              Mended on Ostrey
            </span>
          ),
        }}
        navigationLabel="Mended on Ostrey"
        links={pages.map(([page, path, label]) => ({
          href: address(path, route.selection),
          label,
          'aria-current': page === route.page ? 'page' : undefined,
        }))}
      />
      <Content>
        <View
          key={route.id ?? route.page}
          route={route}
          embedded={embedded}
          search={search}
          go={go}
        />
      </Content>
      <SiteFooter navigationLabel="Mended on Ostrey" groups={[]}>
        The collection hangs in the old waiting room at Hame pier and opens whenever a boat is in.
        If you break something on the way, bring it. Ostrey and everyone on it are invented.
      </SiteFooter>
    </div>
  );
}
