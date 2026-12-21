import { useState } from 'react';
import { Button, Stack, TreeView, Typography, type TreeViewItem } from '@slop2gether/react';
import type { Example } from './gallery';

function icon(path: string) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function comments(count: number) {
  return { count, countLabel: `${count} unread comments` };
}

const folder = icon('M3 5h7l2 2h9v12H3z M3 10h18');
const file = icon('M5 3h9l5 5v13H5z M14 3v6h5 M8 13h8 M8 17h6');
const cover = { id: 'cover', label: 'Cover photo.jpg', icon: file, ...comments(8) };
const issues = [
  {
    id: 'spring',
    label: 'Spring issue',
    ...comments(12),
    icon: folder,
    selectable: false,
    children: [
      {
        id: 'art',
        label: 'Artwork',
        ...comments(8),
        icon: folder,
        selectable: false,
        children: [cover, { id: 'map', label: 'Garden map.svg', icon: file, ...comments(0) }],
      },
      { id: 'intro', label: 'Welcome.md', icon: file, ...comments(4) },
    ],
  },
  {
    id: 'archive',
    label: 'Archive',
    ...comments(0),
    icon: folder,
    selectable: false,
    children: [
      {
        id: 'winter',
        label: 'Winter issue',
        icon: folder,
        selectable: false,
        children: [
          { id: 'illustration', label: 'Cover illustration.svg', icon: file },
          { id: 'interview', label: 'Interview.md', icon: file },
        ],
      },
    ],
  },
  {
    id: 'calendar',
    label: 'Editorial calendar and production deadlines.xlsx',
    icon: file,
    ...comments(106),
  },
];

function TreeViewDemo() {
  const [expanded, setExpanded] = useState(() => new Set(['spring', 'art']));
  const [saved, setSaved] = useState(expanded);
  const [selected, setSelected] = useState<TreeViewItem>(cover);
  return (
    <Stack gap="small">
      <Typography variant="caption">
        Counts show unread comments. Click a folder or press Enter to toggle it without changing the
        selected file. Search for “cover” to see both issues.
      </Typography>
      <TreeView
        aria-label="Newsletter files"
        searchLabel="Search files and folders"
        clearLabel="Clear file search"
        expansionControls
        items={issues}
        expandedIds={expanded}
        onExpansionChange={setExpanded}
        selectedId={selected.id}
        onSelectionChange={setSelected}
      />
      <Typography variant="caption">
        <bdi>Selected · {selected.label}</bdi>
      </Typography>
      <div className="row">
        <Button onClick={() => setSaved(expanded)}>Save view</Button>
        <Button onClick={() => setExpanded(saved)}>Restore view</Button>
      </div>
      <Typography variant="caption" role="status">
        Saved view · {saved.size} open {saved.size === 1 ? 'folder' : 'folders'}
      </Typography>
    </Stack>
  );
}

export default {
  group: 'Navigation',
  render: TreeViewDemo,
  icon: 'M3 3h6v5H3z M6 8v11h8 M6 12h8 M14 9h7v5h-7z M14 17h7v5h-7z',
} satisfies Example;
