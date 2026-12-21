import { useState } from 'react';
import {
  Button,
  CopyButton,
  SegmentedControl,
  Stack,
  Switch,
  TreeView,
  Typography,
  type TreeViewItem,
} from '@slop2gether/react';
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
      {
        id: 'montreal',
        label: 'Montréal',
        icon: folder,
        selectable: false,
        children: [
          { id: 'terrace', label: 'Café terrace.jpg', icon: file },
          { id: 'menu', label: 'Café menu.pdf', icon: file },
          { id: 'eclair', label: 'Éclair.jpg', icon: file },
        ],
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
          { id: 'winter-cover', label: 'Cover photo.jpg', icon: file },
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

function filePath(items: readonly TreeViewItem[], id: string): string | undefined {
  for (const item of items) {
    if (item.id === id) return item.label;
    const child = item.children && filePath(item.children, id);
    if (child) return `${item.label}/${child}`;
  }
}

function TreeViewDemo() {
  const [expanded, setExpanded] = useState(() => new Set(['spring', 'art']));
  const [saved, setSaved] = useState(() => new Set(['spring']));
  const [mode, setMode] = useState('path');
  const [ignoreAccents, setIgnoreAccents] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const [selectedId, setSelectedId] = useState(cover.id);
  const selectedPath = filePath(issues, selectedId);
  return (
    <Stack gap="small">
      <Typography variant="caption">
        Press <kbd>*</kbd> on “Spring issue” to open it and its sibling folders. Choose “Show
        selection” to return to the selected file. Search for “cover”, collapse all folders and use
        “Next match” to see your position above the tree. Row counts show unread comments. Turn on
        “Ignore accents” and try “cafe” by name or “montreal cafe” by path. To try it in the tree,
        search for “jpg”, press <kbd>↓</kbd> and type “e” to focus Éclair.jpg without selecting it.
        Lock the tree and move focus with the arrow keys. Selection and open folders stay in place.
      </Typography>
      <div className="row">
        <label className="row">
          Lock tree
          <Switch
            checked={disabled}
            onChange={(event) => setDisabled(event.currentTarget.checked)}
          />
        </label>
        <label className="row">
          Read-only selection
          <Switch
            aria-disabled={disabled}
            checked={readOnly}
            onChange={(event) => setReadOnly(event.currentTarget.checked)}
          />
        </label>
      </div>
      <div className="row">
        <SegmentedControl
          aria-disabled={disabled}
          label="Search by"
          items={[
            { value: 'name', label: 'Name' },
            { value: 'path', label: 'Path' },
          ]}
          value={mode}
          onValueChange={setMode}
        />
        <label className="row">
          Ignore accents
          <Switch
            aria-disabled={disabled}
            checked={ignoreAccents}
            onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
          />
        </label>
      </div>
      <Typography variant="caption">
        Choose “Show selection”, then press <kbd>↓</kbd> to focus “Garden map.svg”. Press{' '}
        <kbd>Alt+Enter</kbd> to restore the saved view. Focus moves to “Artwork” while “Cover
        photo.jpg” stays selected.
      </Typography>
      <TreeView
        onKeyDown={(event) => {
          if (disabled || event.defaultPrevented || event.nativeEvent.isComposing) return;
          if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key !== 'Enter') return;
          event.preventDefault();
          setExpanded(saved);
        }}
        aria-label="Newsletter files"
        aria-disabled={disabled}
        searchLabel="Search files and folders"
        searchMode={mode === 'path' ? 'path' : 'name'}
        ignoreAccents={ignoreAccents}
        matchControls
        formatMatchPosition={(position, total) => `Match ${position} of ${total}`}
        clearLabel="Clear file search"
        expansionControls
        revealSelectionLabel="Show selection"
        items={issues}
        expandedIds={expanded}
        onExpansionChange={setExpanded}
        readOnly={readOnly}
        selectedId={selectedId}
        onSelectionChange={(item) => setSelectedId(item.id)}
      />
      {selectedPath && (
        <div className="row">
          <Typography variant="caption">
            Selected · <bdi>{selectedPath}</bdi>
          </Typography>
          <CopyButton text={selectedPath} successMessage="Path copied" errorMessage="Copy failed.">
            Copy path
          </CopyButton>
        </div>
      )}
      <div className="row">
        <Button onClick={() => setSaved(expanded)}>Save view</Button>
        <Button
          aria-disabled={disabled}
          aria-keyshortcuts="Alt+Enter"
          onClick={() => setExpanded(saved)}
        >
          Restore view
        </Button>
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
