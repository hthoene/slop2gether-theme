import { useState } from 'react';
import {
  PathEditor,
  PathPointControls,
  SegmentedControl,
  Stack,
  formatPath,
  parsePath,
  type VectorPath,
} from '@slop2gether/react';
import type { Example } from './gallery';

const leaf = parsePath(
  'M150 24C214 58 246 104 236 158C228 200 196 224 150 226C104 224 72 200 64 158C54 104 86 58 150 24Z',
);

export function PathEditorDemo() {
  const [path, setPath] = useState(leaf);
  const [preview, setPreview] = useState<VectorPath | null>(null);
  const [selection, setSelection] = useState<readonly number[]>([1]);
  const [mode, setMode] = useState<'edit' | 'pen'>('edit');
  const shared = {
    path,
    onChange: setPath,
    selection,
    onSelectionChange: setSelection,
    mode,
    onFinish: () => setMode('edit'),
  };
  return (
    <Stack>
      <SegmentedControl
        label="Tool"
        value={mode}
        onValueChange={(value) => setMode(value as typeof mode)}
        items={[
          { value: 'edit', label: 'Edit points' },
          { value: 'pen', label: 'Draw a cutout' },
        ]}
      />
      <div style={{ position: 'relative', width: 280, height: 250, background: '#eef0ea' }}>
        <svg width="280" height="250" role="img" aria-label="Leaf cut from copper">
          <path d={formatPath(preview ?? path)} fill="#b4623a" fillRule="evenodd" />
        </svg>
        <PathEditor {...shared} onPreview={setPreview} />
      </div>
      <PathPointControls {...shared} path={preview ?? path} unit="px" />
    </Stack>
  );
}

export default {
  group: 'Media',
  render: PathEditorDemo,
  icon: 'M4 20C6 9 13 5 20 6 M2 18h4v4H2z M18 4h4v4h-4z',
} satisfies Example;
