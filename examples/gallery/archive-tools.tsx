import { Toolbar } from '@slop2gether/react';
import { glyph, type Entry } from './coast-atlas';
import type { Edit } from './archive-editor';

export const trashIcon = glyph('M2 5h16M7 5V2h6v3M4 5l1 13h10l1-13M8 9v5m4-5v5');

type ToolsProps = {
  current: Entry;
  selected: Entry[];
  searching: boolean;
  inTrash: boolean;
  trash: (items: Entry[]) => void;
  restore: (items: Entry[], choose?: boolean) => void;
  edit: (change: Edit) => void;
};

export function ArchiveTools({
  current,
  selected,
  searching,
  edit,
  inTrash,
  trash,
  restore,
}: ToolsProps) {
  return (
    <Toolbar
      label="File actions"
      groups={[
        {
          id: 'organize',
          label: 'Organize',
          items: inTrash
            ? [
                {
                  id: 'restore',
                  label: 'Restore',
                  icon: glyph('M7 3 2 8l5 5 M2 8h10a5 5 0 0 1 0 10h-2'),
                  disabled: !selected.length,
                  onClick: () => restore(selected),
                },
                {
                  id: 'destination',
                  label: 'Restore to…',
                  icon: glyph('M2 4h6l2 2h8v10H2z M2 8h16'),
                  disabled: !selected.length,
                  onClick: () => restore(selected, true),
                },
              ]
            : [
                {
                  id: 'create',
                  label: 'New folder',
                  icon: glyph('M2 4h6l2 2h8v10H2z M8 11h4m-2-2v4'),
                  disabled: searching,
                  onClick: () => edit({ operation: 'create', item: current }),
                },
                {
                  id: 'rename',
                  label: 'Rename',
                  icon: glyph('M3 13 14 2l4 4L7 17l-5 1z M11 5l4 4'),
                  disabled: selected.length !== 1,
                  onClick: () => edit({ operation: 'rename', item: selected[0] }),
                },
                {
                  id: 'move',
                  label: 'Move to',
                  icon: glyph('M2 10h15m-6-6 6 6-6 6'),
                  disabled: !selected.length,
                  onClick: () => edit({ operation: 'move', items: selected }),
                },
                {
                  id: 'trash',
                  label: 'Move to Trash',
                  icon: trashIcon,
                  disabled: !selected.length,
                  onClick: () => trash(selected),
                },
              ],
        },
      ]}
    />
  );
}
