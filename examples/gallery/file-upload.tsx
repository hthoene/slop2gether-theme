import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { FileInput, FormField, Stack, UploadList, type UploadItem } from '@slop2gether/react';

function advance(item: UploadItem): UploadItem {
  if (item.status !== 'uploading') return item;
  const progress = (item.progress ?? 0) + 5;
  if (progress >= 100)
    return { id: item.id, name: item.name, size: item.size, status: 'completed' };
  return { ...item, progress };
}

function useSimulatedUploads() {
  const [items, setItems] = useState<UploadItem[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  const active = items.some((item) => item.status === 'uploading');

  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setItems((current) => current.map(advance)), 500);
    return () => window.clearInterval(timer);
  }, [active]);

  function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const field = event.currentTarget;
    const additions = Array.from(field.files ?? [], ({ name, size }): UploadItem => ({
      id: String(nextId.current++),
      name,
      size,
      status: 'uploading',
      progress: 0,
    }));
    field.value = '';
    setItems((current) => [...current, ...additions]);
  }

  function update(ids: string[], status: 'canceled' | 'uploading' | 'paused') {
    const selected = new Set(ids);
    setItems((current) =>
      current.map((item): UploadItem => {
        const { id, name, size } = item;
        if (!selected.has(id) || item.status === 'completed') return item;
        if (status === 'canceled') return { id, name, size, status };
        if (item.status === 'paused' || item.status === 'uploading') return { ...item, status };
        return { id, name, size, status, progress: 0 };
      }),
    );
  }

  function clearUploads(ids: string[]) {
    const cleared = new Set(ids);
    if (cleared.size === items.length) input.current?.focus();
    setItems((current) => current.filter((item) => !cleared.has(item.id)));
  }

  return { input, items, addFiles, update, clearUploads };
}

export function FileUpload() {
  const { input, items, addFiles, update, clearUploads } = useSimulatedUploads();

  return (
    <Stack>
      <FormField label="Attachments" hint="Local simulation only. Files stay on your device.">
        <FileInput
          ref={input}
          multiple
          dropLabel="Drop files here or choose files"
          onChange={addFiles}
        />
      </FormField>
      <UploadList
        aria-label="Simulated uploads"
        progressLabel="Files completed"
        items={items}
        labels={{
          uploading: 'Simulating upload',
          completed: 'Simulation complete',
          remove: 'Dismiss',
        }}
        onPause={(id) => update([id], 'paused')}
        onResume={(id) => update([id], 'uploading')}
        onCancel={(id) => update([id], 'canceled')}
        onRetry={(id) => update([id], 'uploading')}
        onRemove={(id) => clearUploads([id])}
        onPauseAll={(ids) => update(ids, 'paused')}
        onResumeAll={(ids) => update(ids, 'uploading')}
        onCancelAll={(ids) => update(ids, 'canceled')}
        onClearCompleted={clearUploads}
        onClearCanceled={clearUploads}
      />
    </Stack>
  );
}
