import { FileSize, TreeTable, type TreeTableItem } from '@slop2gether/react';
import type { Example } from './gallery';

type Folder = { name: string; bytes: number; files: number; children?: Folder[] };

function reel(name: string, gigabytes: number, files: number): Folder {
  return { name, bytes: gigabytes * 1_000_000_000, files };
}

function folder(name: string, children: Folder[]): Folder {
  return {
    name,
    bytes: children.reduce((sum, child) => sum + child.bytes, 0),
    files: children.reduce((sum, child) => sum + child.files, 0),
    children,
  };
}

const archive = folder('All media', [
  folder('Dive reels', [
    reel('Kelp wall', 184, 92),
    reel('Ray pass', 96, 38),
    reel('Night reef', 72, 46),
  ]),
  folder('Shore reels', [reel('Low tide', 54, 32), reel('Rock pools', 26, 13)]),
  folder('Cuts', [reel('Master', 38, 1), reel('Trailers', 12, 4)]),
  folder('Sound', [reel('Reef mic', 14, 120), reel('Voice', 4, 86)]),
]);

function archiveRow({ name, bytes, files, children }: Folder): TreeTableItem {
  return {
    id: name,
    label: name,
    sortValues: { size: bytes },
    cells: {
      size: (
        <span className="film-archive-size">
          <span aria-hidden="true">
            <span style={{ inlineSize: `${(bytes / archive.bytes) * 100}%` }} />
          </span>
          <FileSize bytes={bytes} locale="en" />
        </span>
      ),
      files,
    },
    children: children?.map(archiveRow),
  };
}

function FilmArchive() {
  return (
    <TreeTable
      caption="Glass Reef · Film archive"
      rowHeading="Folder"
      sortableRowHeading
      columns={[
        { id: 'size', label: 'Size', numeric: true, sortable: true },
        { id: 'files', label: 'Files', numeric: true, sortable: true },
      ]}
      items={[archiveRow(archive)]}
      defaultExpandedIds={['All media', 'Dive reels']}
    />
  );
}

export default {
  group: 'Data',
  render: FilmArchive,
  fullWidth: true,
  icon: 'M3 4h18v16H3z M3 9h18 M14 9v11 M6 12v5h5 M6 12h5',
} satisfies Example;
