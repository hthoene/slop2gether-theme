import { useState } from 'react';
import { AttachmentPreview, Stack } from '@slop2gether/react';
import type { Example } from './gallery';

declare const cropPhotos: Record<string, string>;

function proofs() {
  const data = cropPhotos['earthrise/apollo8.jpg'].split(',')[1];
  const photo = Uint8Array.from(atob(data), (character) => character.charCodeAt(0));
  return [
    new File([photo], 'Earthrise.jpg', { type: 'image/jpeg' }),
    new File(['Cover photo by William Anders, NASA, Apollo 8.'], 'Cover credit.txt', {
      type: 'text/plain',
    }),
  ];
}

function CoverFiles() {
  const [files] = useState(proofs);
  return (
    <Stack gap="small">
      <strong>Lunar Journal cover</strong>
      {files.map((file) => (
        <AttachmentPreview key={file.name} file={file} />
      ))}
    </Stack>
  );
}

export default {
  group: 'Data',
  render: CoverFiles,
  icon: 'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M16 8h1',
} satisfies Example;
