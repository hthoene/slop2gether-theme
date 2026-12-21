import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { FileInput, FormField, Stack, UploadList, type UploadItem } from '@slop2gether/react';

function advance(item: UploadItem): UploadItem {
  if (item.status !== 'uploading') return item;
  const progress = (item.progress ?? 0) + 5;
  if (progress >= 100)
    return { id: item.id, name: item.name, size: item.size, status: 'completed' };
  return { ...item, progress };
}

export function FileUpload() {
  const [items, setItems] = useState<UploadItem[]>([]);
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

  function update(id: string, status: 'canceled' | 'uploading' | 'paused') {
    setItems((current) =>
      current.map((item): UploadItem => {
        if (item.id !== id) return item;
        const { name, size } = item;
        if (status === 'canceled') return { id, name, size, status };
        if (item.status === 'paused' || item.status === 'uploading') return { ...item, status };
        return { id, name, size, status, progress: 0 };
      }),
    );
  }

  return (
    <Stack>
      <FormField label="Attachments" hint="Local simulation only. Files stay on your device.">
        <FileInput multiple dropLabel="Drop files here or choose files" onChange={addFiles} />
      </FormField>
      <UploadList
        aria-label="Simulated uploads"
        items={items}
        labels={{ uploading: 'Simulating upload', completed: 'Simulation complete' }}
        onPause={(id) => update(id, 'paused')}
        onResume={(id) => update(id, 'uploading')}
        onCancel={(id) => update(id, 'canceled')}
        onRetry={(id) => update(id, 'uploading')}
      />
    </Stack>
  );
}
