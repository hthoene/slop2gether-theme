import { useEffect, useRef, useState } from 'react';
import {
  Button,
  FileInput,
  FormField,
  Stack,
  Switch,
  UploadList,
  type UploadItem,
} from '@slop2gether/react';

type SimulatedUpload = UploadItem & { progress: number; failFirstAttempt: boolean };

const sampleFiles = [
  { name: 'Program.pdf', size: 600_000 },
  { name: 'Cover.jpg', size: 2_400_000 },
  { name: 'Audio guide.mp3', size: 8_000_000 },
  { name: 'Trailer.mp4', size: 17_000_000 },
  { name: 'Photos.zip', size: 32_000_000 },
];

function schedule(items: SimulatedUpload[], paused = false) {
  if (paused && items.some((item) => item.status === 'paused')) return { items, paused };

  let available = 2 - items.filter((item) => item.status === 'uploading').length;
  const scheduled = items.map((item): SimulatedUpload => {
    if (item.status !== 'queued' || available <= 0) return item;
    available--;
    return { ...item, status: 'uploading' };
  });
  return { items: scheduled, paused: false };
}

function advance(item: SimulatedUpload): SimulatedUpload {
  if (item.status !== 'uploading') return item;
  const progress = item.progress + 5;
  if (item.failFirstAttempt && progress >= 50) {
    return {
      ...item,
      progress,
      status: 'failed',
      error: 'Simulated interruption. Retry to finish.',
    };
  }
  return { ...item, progress, status: progress >= 100 ? 'completed' : 'uploading' };
}

function useSimulatedUploads(failFirstAttempt: boolean) {
  const [{ items }, setQueue] = useState(() => schedule([]));
  const [removed, setRemoved] = useState(new Set<string>());
  const nextId = useRef(0);
  const active = items.some((item) => item.status === 'uploading');

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setQueue((current) => schedule(current.items.map(advance), current.paused));
    }, 500);
    return () => window.clearInterval(timer);
  }, [active]);

  function addFiles(files: ArrayLike<Pick<File, 'name' | 'size'>>) {
    const additions = Array.from(files, ({ name, size }): SimulatedUpload => ({
      id: String(nextId.current++),
      name,
      size,
      status: 'queued',
      progress: 0,
      failFirstAttempt,
    }));
    setQueue((current) => schedule([...current.items, ...additions], current.paused));
  }

  function update(ids: string[], action: 'cancel' | 'pause' | 'pauseAll' | 'resume' | 'retry') {
    const selected = new Set(ids);
    setQueue((current) => {
      const updated = current.items.map((item): SimulatedUpload => {
        if (!selected.has(item.id) || item.status === 'completed') return item;
        if (action === 'cancel') return { ...item, status: 'canceled' };
        if (action === 'retry') {
          return { ...item, status: 'queued', progress: 0, failFirstAttempt: false };
        }
        if (action === 'resume') return { ...item, status: 'queued' };
        return { ...item, status: 'paused' };
      });
      const paused = action === 'pauseAll' || (current.paused && action !== 'resume');
      return schedule(updated, paused);
    });
  }

  function clearUploads(ids: string[]) {
    setRemoved(new Set(ids));
    setQueue((current) => ({
      ...current,
      items: current.items.filter((item) => !removed.has(item.id)),
    }));
  }

  return {
    items: items.filter((item) => !removed.has(item.id)),
    addFiles,
    update,
    clearUploads,
    undoRemoval: removed.size ? () => setRemoved(new Set()) : undefined,
  };
}

export function FileUpload() {
  const [failFirstAttempt, setFailFirstAttempt] = useState(false);
  const { items, addFiles, update, clearUploads, undoRemoval } =
    useSimulatedUploads(failFirstAttempt);

  return (
    <Stack>
      <Stack direction="row" justify="space-between">
        <label className="row">
          <Switch
            checked={failFirstAttempt}
            onChange={(event) => setFailFirstAttempt(event.currentTarget.checked)}
          />
          Fail the first attempt for new files
        </label>
        <Button onClick={() => addFiles(sampleFiles)}>Add {sampleFiles.length} sample files</Button>
      </Stack>
      <FormField
        label="Attachments"
        hint="Two uploads run at a time. The simulation uses only file names and sizes on your device."
      >
        <FileInput
          multiple
          dropLabel="Drop files here or choose files"
          onChange={({ currentTarget }) => {
            addFiles(currentTarget.files ?? []);
            currentTarget.value = '';
          }}
        />
      </FormField>
      <UploadList
        aria-label="Simulated uploads"
        progressLabel="Files completed"
        byteProgressLabel="Data uploaded"
        items={items}
        labels={{
          uploading: 'Simulating upload',
          completed: 'Simulation complete',
          remove: 'Dismiss',
          undoRemoval: 'Undo dismissal',
        }}
        onUndoRemoval={undoRemoval}
        onPause={(id) => update([id], 'pause')}
        onResume={(id) => update([id], 'resume')}
        onCancel={(id) => update([id], 'cancel')}
        onRetry={(id) => update([id], 'retry')}
        onRemove={(id) => clearUploads([id])}
        onPauseAll={(ids) => update(ids, 'pauseAll')}
        onResumeAll={(ids) => update(ids, 'resume')}
        onCancelAll={(ids) => update(ids, 'cancel')}
        onRetryFailed={(ids) => update(ids, 'retry')}
        onClearCompleted={clearUploads}
        onClearCanceled={clearUploads}
      />
    </Stack>
  );
}
