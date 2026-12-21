import { useState } from 'react';
import {
  Button,
  SegmentedControl,
  SettingRow,
  Switch,
  Typography,
  UploadList,
  type UploadItem,
} from '@slop2gether/react';
import type { Example } from './gallery';

const initial: UploadItem[] = [
  { id: 'cover', name: 'Spring cover.jpg', size: 2_400_000, status: 'uploading', progress: 68 },
  { id: 'empty', name: 'Empty draft.txt', size: 0, status: 'completed' },
  { id: 'trailer', name: 'Trailer.mp4', size: 15_800_000, status: 'uploading', progress: 22 },
  { id: 'artist', name: 'Artist Re\u0301sume\u0301.pdf', size: 540_000, status: 'queued' },
  { id: 'guide', name: 'Audio guide.mp3', size: 8_100_000, status: 'paused', progress: 35 },
  { id: 'notes', name: 'Studio notes.pdf', size: 840_000, status: 'completed' },
  {
    id: 'map',
    name: 'Workshop map.svg',
    size: 18_500,
    status: 'failed',
    error: 'Connection lost. Try again.',
  },
  { id: 'photos', name: 'Exhibition-photographs.zip', size: 32_000_000, status: 'canceled' },
  {
    id: 'resume',
    name: 'Résumé.pdf',
    size: 301_500,
    status: 'failed',
    error: 'Server timed out. Try again.',
  },
];

function advance(item: UploadItem): UploadItem {
  if (item.status === 'queued') return { ...item, status: 'uploading', progress: 0 };
  if (item.status !== 'uploading') return item;
  const progress = (item.progress ?? 0) + 25;
  if (progress >= 100)
    return { id: item.id, name: item.name, size: item.size, status: 'completed' };
  return { ...item, progress };
}

function UploadListDemo() {
  const [items, setItems] = useState(initial);
  const [locked, setLocked] = useState(false);
  const [units, setUnits] = useState('decimal');
  const [ignoreAccents, setIgnoreAccents] = useState(true);
  const [missingSizes, setMissingSizes] = useState(false);
  const [removed, setRemoved] = useState(new Set<string>());
  const visible = items.filter((item) => !removed.has(item.id));
  const canAdvance = items.some((item) => item.status === 'uploading' || item.status === 'queued');

  function update(ids: string[], status: 'canceled' | 'uploading' | 'paused') {
    const selected = new Set(ids);
    setItems((current) =>
      current.map((item): UploadItem => {
        const { id, name, size } = item;
        if (!selected.has(id)) return item;
        if (status === 'canceled') return { id, name, size, status };
        if (item.status === 'paused' || item.status === 'uploading') return { ...item, status };
        return { id, name, size, status, progress: 0 };
      }),
    );
  }

  function clearUploads(ids: string[]) {
    setItems(visible);
    setRemoved(new Set(ids));
  }

  return (
    <div className="field-demo">
      <SegmentedControl
        label="Units"
        value={units}
        onValueChange={setUnits}
        items={[
          { value: 'decimal', label: 'Decimal' },
          { value: 'binary', label: 'Binary' },
        ]}
      />
      <SettingRow label="Ignore accents">
        <Switch
          checked={ignoreAccents}
          onChange={(event) => setIgnoreAccents(event.currentTarget.checked)}
        />
      </SettingRow>
      <SettingRow label="Simulate missing sizes">
        <Switch
          checked={missingSizes}
          onChange={(event) => setMissingSizes(event.currentTarget.checked)}
        />
      </SettingRow>
      <SettingRow
        label="Lock upload actions"
        description="You can still search the list and advance simulated uploads."
      >
        <Switch checked={locked} onChange={(event) => setLocked(event.currentTarget.checked)} />
      </SettingRow>
      <UploadList
        aria-label="Exhibition files"
        aria-disabled={locked}
        progressLabel="Files uploaded"
        byteProgressLabel="Data uploaded"
        firstErrorLabel="Go to first failed upload"
        failedOnlyLabel="Failed only"
        copyFailedNamesLabel="Copy failed file names"
        largestFirstLabel="Largest first"
        searchLabel="Search by file name (try “resume”)"
        ignoreAccents={ignoreAccents}
        showSizeSummary
        showUnknownSizes
        binary={units === 'binary'}
        items={visible.map((item) =>
          missingSizes && (item.id === 'cover' || item.id === 'map')
            ? { ...item, size: undefined }
            : item,
        )}
        onUndoRemoval={removed.size ? () => setRemoved(new Set()) : undefined}
        labels={{ undoRemoval: `Undo removal (${removed.size})` }}
        onPause={(id) => update([id], 'paused')}
        onResume={(id) => update([id], 'uploading')}
        onCancel={(id) => update([id], 'canceled')}
        onRetry={(id) => update([id], 'uploading')}
        onRemove={(id) => clearUploads([id])}
        onPauseAll={(ids) => update(ids, 'paused')}
        onResumeAll={(ids) => update(ids, 'uploading')}
        onCancelAll={(ids) => update(ids, 'canceled')}
        onRetryFailed={(ids) => update(ids, 'uploading')}
        onClearCompleted={clearUploads}
        onClearCanceled={clearUploads}
      />
      <Button
        variant="primary"
        onClick={() => {
          if (canAdvance) setItems(items.map(advance));
          else {
            setItems(initial);
            setRemoved(new Set());
          }
        }}
      >
        {canAdvance ? 'Advance simulated uploads' : 'Restart simulation'}
      </Button>
      <Typography variant="caption">
        Local simulation only. No files are sent or deleted.
      </Typography>
    </div>
  );
}

export default {
  group: 'Feedback',
  render: UploadListDemo,
  icon: 'M12 16V3m-6 6 6-6 6 6M4 15v5h16v-5',
} satisfies Example;
