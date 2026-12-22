import { useState } from 'react';
import { VersionHistory } from '@slop2gether/react';
import type { Example } from './gallery';

const editions = [
  { id: '3', label: 'Sunday walk · v3', detail: '09:00 · Covered market' },
  { id: '2', label: 'Sunday walk · v2', detail: '08:30 · West pier' },
  { id: '1', label: 'Sunday walk · v1', detail: '08:00 · Ferry landing' },
];

function WalkHistory() {
  const [versions, setVersions] = useState(editions);
  const [selectedId, select] = useState('2');
  return (
    <VersionHistory
      label="Meeting point"
      versions={versions}
      selectedId={selectedId}
      onSelectionChange={select}
      onRestore={(source) => {
        const id = String(versions.length + 1);
        const detail = versions.find((version) => version.id === source)!.detail;
        setVersions([{ id, label: `v${id} from v${source}`, detail }, ...versions]);
        select(versions[0].id);
      }}
    />
  );
}

export default {
  group: 'Data',
  icon: 'M3 11a9 9 0 1 1 2 7 M3 4v7h7 M12 7v5l4 2',
  render: WalkHistory,
} satisfies Example;
