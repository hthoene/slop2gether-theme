import { useState } from 'react';
import { Button, UploadList, type UploadItem } from '@slop2gether/react';
import type { Example } from './gallery';

const initial: UploadItem[] = [
  { id: 'cover', name: 'Spring cover.jpg', status: 'uploading', progress: 68 },
  { id: 'notes', name: 'Studio notes.pdf', status: 'completed' },
  { id: 'map', name: 'Workshop map.svg', status: 'failed', error: 'Connection lost. Try again.' },
  { id: 'photos', name: 'Exhibition-photographs.zip', status: 'uploading', progress: 24 },
];

function advance(item: UploadItem): UploadItem {
  if (item.status !== 'uploading') return item;
  const progress = (item.progress ?? 0) + 25;
  if (progress >= 100) return { id: item.id, name: item.name, status: 'completed' };
  return { ...item, progress };
}

function UploadListDemo() {
  const [items, setItems] = useState(initial);
  const active = items.some((item) => item.status === 'uploading');

  function update(id: string, status: 'canceled' | 'uploading') {
    setItems((current) =>
      current.map((item): UploadItem => {
        if (item.id !== id) return item;
        const { name } = item;
        return status === 'canceled' ? { id, name, status } : { id, name, status, progress: 0 };
      }),
    );
  }

  return (
    <div className="field-demo">
      <UploadList
        aria-label="Exhibition files"
        items={items}
        onCancel={(id) => update(id, 'canceled')}
        onRetry={(id) => update(id, 'uploading')}
      />
      <Button onClick={() => setItems(active ? items.map(advance) : initial)}>
        {active ? 'Advance simulated uploads' : 'Restart simulation'}
      </Button>
      <span>Local simulation only. No files are sent.</span>
    </div>
  );
}

export default {
  group: 'Feedback',
  render: UploadListDemo,
  icon: 'M12 16V3m-6 6 6-6 6 6M4 15v5h16v-5',
} satisfies Example;
