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

type SectionHistory = { action: 'undo' | 'redo'; sections: ReorderableListItem[] };

function useSectionOrder() {
  const [sections, setSections] = useState(initialSections);
  const [history, setHistory] = useState<SectionHistory>();
  const [restored, setRestored] = useState<number>();
  const list = useRef<HTMLOListElement>(null);
  const movedId = useRef<string | null>(null);

  function onReorder(next: ReorderableListItem[]) {
    setHistory({ action: 'undo', sections });
    setSections(next);
    setRestored(undefined);
  }

  function moveMessage(item: ReorderableListItem, position: number, total: number) {
    movedId.current = item.id;
    return `${item.label} moved to position ${position} of ${total}.`;
  }

  function restore() {
    if (!history) return;
    setRestored(history.sections.findIndex((section) => section.id === movedId.current));
    setSections(history.sections);
    setHistory({ action: history.action === 'undo' ? 'redo' : 'undo', sections });
  }

  useLayoutEffect(() => {
    if (restored === undefined) return;
    const row = list.current?.children[restored];
    row?.querySelector<HTMLButtonElement>('button:not([aria-disabled="true"])')?.focus({
      preventScroll: true,
    });
    row?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [restored]);

  const action = history?.action;
  const status =
    restored === undefined
      ? 'Ctrl+Z or Cmd+Z to undo. Add Shift to redo.'
      : `${action === 'redo' ? 'Undone' : 'Redone'}. ${sections[restored].label} at #${restored + 1}.`;
  return { list, sections, onReorder, moveMessage, action, restore, status };
}

function MoveHistory({
  action,
  restore,
  status,
}: Pick<ReturnType<typeof useSectionOrder>, 'action' | 'restore' | 'status'>) {
  return (
    <div className="row">
      <Button
        disabled={action !== 'undo'}
        aria-label="Undo last move"
        aria-keyshortcuts="Control+z Meta+z"
        onClick={restore}
      >
        Undo
      </Button>
      <Button
        disabled={action !== 'redo'}
        aria-label="Redo last move"
        aria-keyshortcuts="Control+Shift+z Meta+Shift+z"
        onClick={restore}
      >
        Redo
      </Button>
      <Typography
        as="span"
        variant="caption"
        role="status"
        style={{ marginBlockStart: 0, flex: '1 1 16rem' }}
      >
        {status}
      </Typography>
    </div>
  );
}

function ReorderableListDemo() {
  const [locked, setLocked] = useState(false);
  const [showBoundaryButtons, setShowBoundaryButtons] = useState(true);
  const { list, sections, onReorder, moveMessage, action, restore, status } = useSectionOrder();

  return (
    <div
      className="field-demo"
      onKeyDown={(event) => {
        if (locked || event.altKey || event.repeat || event.defaultPrevented) return;
        if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z') return;
        if (action !== (event.shiftKey ? 'redo' : 'undo')) return;
        event.preventDefault();
        restore();
      }}
    >
      <label className="row">
        <Switch
          checked={showBoundaryButtons}
          onChange={(event) => setShowBoundaryButtons(event.currentTarget.checked)}
        />
        Show top and bottom buttons
      </label>
      <label className="row">
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
        Lock order
      </label>
      <Typography variant="caption">
        Focus any move button and press Alt+↑ or Alt+↓ to move to the next free position.
      </Typography>
      <ReorderableList
        ref={list}
        aria-label="Newsletter sections"
        aria-disabled={locked}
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
      <MoveHistory
        action={locked ? undefined : action}
        restore={restore}
        status={locked ? 'Unlock the order to move sections, undo or redo.' : status}
      />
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
