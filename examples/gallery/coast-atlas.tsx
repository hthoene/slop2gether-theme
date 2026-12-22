import {
  Button,
  DescriptionList,
  FileSize,
  type SortDirection,
  type TreeViewItem,
} from '@slop2gether/react';
import { Kingfisher } from './kingfisher';
import { NorthPoint } from './north-point';
import type { Proof } from './proof-comments';

export type Entry = {
  id: string;
  parent: string;
  name: string;
  modified: string;
  bytes?: number;
  note?: string;
  original?: { parent: string; location: string };
};

function folder(id: string, parent: string, name: string, modified: string): Entry {
  return { id, parent, name, modified };
}

function file(
  id: string,
  parent: string,
  name: string,
  modified: string,
  bytes: number,
  note: string,
): Entry {
  return { id, parent, name, modified, bytes, note };
}

export const checkedNotes = `West bank, below the old eel trap
05:14  One kingfisher on the willow snag.
05:16  Dived twice in the lee of the bank.
05:27  The snag is empty. Light rain begins.
05:31  Single sharp call under the bridge.
05:43  A fish flashes under the footbridge.
05:48  Bird returns with a stickleback.
06:02  Low flight along the drain.
06:09  Perched on the second fence post.
06:18  A boat nudges the reeds flat.
06:25  Last call just above the weir.
Sketch the broken tip of the willow for plate 07.`;

export const atlas = [
  folder('atlas', '', 'Coast atlas', '2026-06-18'),
  folder('field', 'atlas', 'Field notes', '2026-05-21'),
  folder('plates', 'atlas', 'Plate scans', '2026-06-07'),
  folder('proofs', 'atlas', 'Print proofs', '2026-06-18'),
  folder('bind', 'atlas', 'Bindery', '2026-06-14'),
  folder('inks', 'proofs', 'Separations', '2026-06-09'),
  folder('olds', 'proofs', 'First pulls', '2026-06-05'),
  folder('marks', 'field', 'North spit', '2026-05-21'),
  file(
    'map',
    'atlas',
    'Folding map.pdf',
    '2026-06-14',
    2380000,
    'Gatefold insert between pages 16 and 17.',
  ),
  file(
    'tides',
    'marks',
    'Tide log.csv',
    '2026-05-21',
    16250,
    'High water readings at the lighthouse steps.',
  ),
  file(
    'survey',
    'field',
    'Reed beds.txt',
    '2026-05-17',
    new TextEncoder().encode(checkedNotes).length,
    'Kingfisher sightings along the west bank.',
  ),
  file(
    'block',
    'plates',
    'Reed block.tif',
    '2026-06-07',
    36400000,
    'Mirror scan of the key block at 600 dpi.',
  ),
  file(
    'bird',
    'proofs',
    'Kingfisher.svg',
    '2026-06-18',
    318000,
    'Plate 07 · Three inks on warm stock. Keep the deckled edge clear of the reeds.',
  ),
  file(
    'light',
    'proofs',
    'North point.svg',
    '2026-06-17',
    242000,
    'Plate 08 · Check registration at the waterline.',
  ),
  file(
    'blue',
    'inks',
    'North point blue.svg',
    '2026-06-09',
    184000,
    'Key plate with the lighthouse and waves.',
  ),
  file(
    'red',
    'inks',
    'North point red.svg',
    '2026-06-09',
    58000,
    'Sun and reflections for the second pass.',
  ),
  file(
    'old',
    'olds',
    'Kingfisher.svg',
    '2026-06-05',
    296000,
    'First pull before the beak was recut.',
  ),
  file(
    'order',
    'proofs',
    'Plate order.csv',
    '2026-06-14',
    4300,
    'Sixteen plates sequenced from estuary to open sea.',
  ),
  file(
    'paper',
    'proofs',
    'Stock tests.pdf',
    '2026-06-11',
    1460000,
    'Show-through on three weights of cotton paper.',
  ),
  file(
    'notes',
    'proofs',
    'Press log.txt',
    '2026-06-18',
    9260,
    'Roller settings for the final run of 250 copies.',
  ),
  file(
    'spine',
    'bind',
    'Spine width.pdf',
    '2026-06-14',
    710000,
    'Allow 12 mm for the sewn sections.',
  ),
];

export function pathTo(entries: Entry[], id: string) {
  const path: Entry[] = [];
  let folder = entries.find((item) => item.id === id);
  while (folder) {
    path.unshift(folder);
    const parent = folder.parent;
    folder = entries.find((item) => item.id === parent);
  }
  return path;
}

export function locationOf(entries: Entry[], id: string) {
  return pathTo(entries, id)
    .map((item) => item.name)
    .join(' / ');
}

export type ArchiveSort = { column: 'Name' | 'Modified' | 'Size'; direction: SortDirection };
export const nameOrder: ArchiveSort = { column: 'Name', direction: 'ascending' };

function sizeOf(entries: Entry[], item: Entry) {
  return item.bytes ?? entries.filter((child) => child.parent === item.id).length;
}

export function sorted(rows: Entry[], sort = nameOrder, entries = rows) {
  const sign = sort.direction === 'ascending' ? 1 : -1;
  return rows.slice().sort((a, b) => {
    if (a.bytes === undefined && b.bytes !== undefined) return -1;
    if (b.bytes === undefined && a.bytes !== undefined) return 1;
    const name = a.name.localeCompare(b.name, 'en', { numeric: true });
    if (sort.column === 'Name') return sign * name;
    const difference =
      sort.column === 'Modified'
        ? Date.parse(a.modified) - Date.parse(b.modified)
        : sizeOf(entries, a) - sizeOf(entries, b);
    return sign * difference || name;
  });
}

export function glyph(path: string) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={path} />
    </svg>
  );
}

export const archiveTypes = [
  { value: 'all', label: 'All' },
  { value: 'images', label: 'Images' },
  { value: 'documents', label: 'Documents' },
  { value: 'folders', label: 'Folders' },
] as const;

export type ArchiveType = (typeof archiveTypes)[number]['value'];
export type ArchiveFilter = { search: string; type: ArchiveType };

export function typeOf(item: Entry): ArchiveType {
  if (item.bytes === undefined) return 'folders';
  return /\.(avif|gif|jpe?g|png|svg|tiff?|webp)$/i.test(item.name) ? 'images' : 'documents';
}

export function entryIcon(item: Entry) {
  const type = typeOf(item);
  if (type === 'folders') return glyph('M2 4h6l2 2h8v10H2z M2 8h16');
  if (type === 'images') return glyph('M2 3h16v14H2z M2 14l5-5 4 4 3-3 4 4 M13 7h1');
  return glyph('M4 2h8l4 4v12H4z M11 2v5h5 M7 11h6 M7 14h4');
}

export function folderTree(entries: Entry[], parent = ''): TreeViewItem[] {
  return sorted(entries.filter((item) => item.parent === parent && item.bytes === undefined)).map(
    (item) => ({
      id: item.id,
      label: item.name,
      icon: entryIcon(item),
      children: folderTree(entries, item.id),
    }),
  );
}

export function extent(entries: Entry[], item: Entry) {
  if (item.bytes !== undefined) return <FileSize bytes={item.bytes} locale="en" />;
  const count = sizeOf(entries, item);
  return count === 1 ? '1 item' : count + ' items';
}

export function dateLabel(item: Pick<Entry, 'modified'>) {
  return new Date(item.modified).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function ArchiveSources({ entries, items }: { entries: Entry[]; items: Entry[] }) {
  const source = (item: Entry) => item.original?.location ?? locationOf(entries, item.parent);
  const sources = [...new Set(items.map(source))];
  return (
    <DescriptionList
      items={sources.map((parent) => ({
        id: parent,
        label: parent,
        value: items
          .filter((item) => source(item) === parent)
          .map((item) => (
            <div key={item.id}>
              <bdi>{item.name}</bdi>
            </div>
          )),
      }))}
    />
  );
}

type DetailsProps = {
  entries: Entry[];
  item: Entry;
  compare?: () => void;
  review?: (proof: Proof) => void;
};

export function ArchiveDetails({ entries, item, compare, review }: DetailsProps) {
  return (
    <div className="atlas-details">
      <strong>
        <bdi>{item.name}</bdi>
      </strong>
      {item.id === 'bird' && <Kingfisher />}
      {item.id === 'light' && <NorthPoint ink="both" />}
      {(item.id === 'blue' || item.id === 'red') && <NorthPoint ink={item.id} />}
      {(item.id === 'bird' || item.id === 'light') && review && (
        <Button
          aria-haspopup="dialog"
          onClick={() => review(item.id === 'bird' ? 'bird' : 'light')}
        >
          Review print
        </Button>
      )}
      {item.note && <p>{item.note}</p>}
      {item.id === 'survey' && compare && (
        <Button aria-haspopup="dialog" onClick={compare}>
          Compare versions
        </Button>
      )}
      <DescriptionList
        items={[
          {
            id: 'size',
            label: item.bytes === undefined ? 'Contents' : 'Size',
            value: extent(entries, item),
          },
          { id: 'modified', label: 'Modified', value: dateLabel(item) },
          {
            id: 'location',
            label: item.original ? 'Original location' : 'Location',
            value: item.original?.location ?? (locationOf(entries, item.parent) || 'Project root'),
          },
        ]}
      />
    </div>
  );
}
