import { useLayoutEffect, useRef, useState } from 'react';
import { Button, ReorderableList, Switch, Typography } from '@slop2gether/react';
import type { ReorderableListItem } from '@slop2gether/react/reorderable-list';
import type { Example } from './gallery';

const initialSections: ReorderableListItem[] = [
  { id: 'updates', label: 'Studio news' },
  { id: 'events', label: 'Workshops and events', fixed: true },
  { id: 'interview', label: 'Artist interview' },
  { id: 'links', label: 'Recommended reading' },
  { id: 'exhibitions', label: 'Exhibition guide' },
  { id: 'process', label: 'Behind the scenes' },
  { id: 'members', label: 'Member spotlight' },
  { id: 'residencies', label: 'Open calls' },
  { id: 'archive', label: 'From the archive' },
  { id: 'letters', label: 'Reader letters' },
  { id: 'resources', label: 'Tools and materials' },
  { id: 'preview', label: 'Next issue' },
];

function useSectionOrder() {
  const [sections, setSections] = useState(initialSections);
  const [previous, setPrevious] = useState<ReorderableListItem[]>();
  const [restored, setRestored] = useState<number>();
  const list = useRef<HTMLOListElement>(null);
  const movedId = useRef<string | null>(null);

  function onReorder(next: ReorderableListItem[]) {
    setPrevious(sections);
    setSections(next);
    setRestored(undefined);
  }

  function moveMessage(item: ReorderableListItem, position: number, total: number) {
    movedId.current = item.id;
    return `${item.label} moved to position ${position} of ${total}.`;
  }

  function undo() {
    if (!previous) return;
    setRestored(previous.findIndex((section) => section.id === movedId.current));
    setSections(previous);
    setPrevious(undefined);
  }

  useLayoutEffect(() => {
    if (restored === undefined) return;
    const row = list.current?.children[restored];
    row?.querySelector<HTMLButtonElement>('button:not([aria-disabled="true"])')?.focus({
      preventScroll: true,
    });
    row?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [restored]);

  return { list, sections, onReorder, moveMessage, undo, canUndo: !!previous, restored };
}

function ReorderableListDemo() {
  const [showBoundaryButtons, setShowBoundaryButtons] = useState(true);
  const { list, sections, onReorder, moveMessage, undo, canUndo, restored } = useSectionOrder();

  return (
    <div
      className="field-demo"
      onKeyDown={(event) => {
        if (!canUndo || event.altKey || event.shiftKey || event.repeat) return;
        if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return;
        event.preventDefault();
        undo();
      }}
    >
      <label className="row">
        <Switch
          checked={showBoundaryButtons}
          onChange={(event) => setShowBoundaryButtons(event.currentTarget.checked)}
        />
        Show top and bottom buttons
      </label>
      <Typography variant="caption">
        Focus any move button and press Alt+↑ or Alt+↓ to move to the next free position.
      </Typography>
      <ReorderableList
        ref={list}
        aria-label="Newsletter sections"
        style={{
          maxBlockSize: 'min(24rem, 60svh)',
          overflowY: 'auto',
          scrollPaddingBlock: 'var(--s2g-space-2)',
        }}
        items={sections}
        onReorder={onReorder}
        moveMessage={moveMessage}
        showBoundaryButtons={showBoundaryButtons}
      />
      <div className="row">
        <Button disabled={!canUndo} aria-keyshortcuts="Control+z Meta+z" onClick={undo}>
          Undo last move
        </Button>
        <Typography as="span" variant="caption" role="status" style={{ marginBlockStart: 0 }}>
          {restored === undefined ? 'Ctrl+Z or Cmd+Z' : `Restored to #${restored + 1}`}
        </Typography>
      </div>
      <Typography variant="caption">
        Drag the six dots and hold near the top or bottom edge to scroll. Release to move or press
        Escape to cancel. The events section stays in second place.
      </Typography>
    </div>
  );
}

export default {
  group: 'Data',
  render: ReorderableListDemo,
  icon: 'M3 6h10M3 12h10M3 18h10M19 4v16M16 7l3-3 3 3M16 17l3 3 3-3',
} satisfies Example;
