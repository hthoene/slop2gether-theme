import { SiteFooter, SiteHeader } from '@slop2gether/react';
import { address } from './tally-address';
import { Article } from './tally-article';
import { useArrivals } from './tally-convoy';
import { Front } from './tally-front';
import { Archive, CorrectionsPage, DeskPage, WriterPage } from './tally-pages';
import { desks, writers, type Desk } from './tally-people';
import { useRoute, type Route } from './tally-route';
import { editions, fullDate, storyById } from './tally-stories';
import { tallyStyles } from './tally-styles';
import type { Levels } from './tally-types';

const site = 'The Marrowby Tally';

const names: { [Page in Route['page']]: (route: Extract<Route, { page: Page }>) => string } = {
  front: ({ date }) => (date === editions[0].date ? '' : fullDate(date)),
  desk: ({ id }) => desks[id].name,
  story: ({ id }) => storyById.get(id)!.title,
  writer: ({ id }) => writers[id].name,
  archive: ({ selection }) => (selection.q ? `“${selection.q}” in the archive` : 'Archive'),
  corrections: () => 'Corrections',
};

function titleOf(route: Route) {
  const name = (names[route.page] as (route: Route) => string)(route);
  return name ? `${name} – ${site}` : site;
}

function levelsFor(embedded: boolean): Levels {
  if (embedded) return { title: 'h3', section: 'h4', group: 'h5' };
  return { title: 'h1', section: 'h2', group: 'h3' };
}

export function TallyWebsite({ embedded = false }: { embedded?: boolean }) {
  const { website, route, leave, search } = useRoute(titleOf, embedded);
  const live = route.page === 'story' && route.id === 'convoy';
  const arrived = useArrivals(live);
  const levels = levelsFor(embedded);
  const Content = embedded ? 'div' : 'main';
  const current = route.page === 'desk' ? route.id : route.page;
  const links = [
    ...(Object.keys(desks) as Desk[]).map((id) => ({ id: id as string, label: desks[id].name })),
    { id: 'archive', label: 'Archive' },
  ];

  return (
    <div ref={website} className="tally" onClickCapture={(event) => leave(event.target)}>
      <style>{tallyStyles}</style>
      <SiteHeader
        brand={{ href: address(), label: site }}
        navigationLabel="Sections"
        links={links.map(({ id, label }) => ({
          href: address(id),
          label,
          'aria-current': id === current ? 'page' : undefined,
        }))}
      />
      <Content className="tally-content">
        {route.page === 'front' && <Front date={route.date} arrived={arrived} levels={levels} />}
        {route.page === 'story' && (
          <Article
            key={route.id}
            id={route.id}
            arrived={arrived}
            levels={levels}
            embedded={embedded}
          />
        )}
        {route.page === 'desk' && <DeskPage id={route.id} levels={levels} />}
        {route.page === 'writer' && <WriterPage id={route.id} levels={levels} />}
        {route.page === 'archive' && (
          <Archive selection={route.selection} levels={levels} search={search} />
        )}
        {route.page === 'corrections' && <CorrectionsPage levels={levels} />}
      </Content>
      <SiteFooter
        navigationLabel="About the paper"
        headingAs={levels.section}
        groups={[
          {
            heading: 'Who writes here',
            links: Object.entries(writers).map(([id, { name }]) => ({
              href: address(`by/${id}`),
              children: name,
            })),
          },
          {
            heading: 'Look something up',
            links: [
              { href: address('archive'), children: 'Archive' },
              { href: address('corrections'), children: 'Corrections' },
              { href: address(editions[1].date), children: 'Yesterday’s front page' },
            ],
          },
        ]}
      >
        <strong>{site}</strong>
        <br />
        3 Tallyman’s Yard, behind the Exchange
        <br />
        The front desk is open Monday to Saturday from seven. Bring the paper back if it is wet.
        <br />
        Marrowby, its people and its parrot are invented.
      </SiteFooter>
    </div>
  );
}
