import { useEffect, useState } from 'react';
import { AttachmentPreview, Skeleton, Stack } from '@slop2gether/react';
import type { Example } from './gallery';

const credit = new File(['Cover photo by William Anders, NASA, Apollo 8.'], 'Cover credit.txt', {
  type: 'text/plain',
});

function CoverFiles() {
  const [photo, setPhoto] = useState<File>();

  useEffect(() => {
    let active = true;
    fetch('earthrise/apollo8.jpg')
      .then((response) =>
        response.ok ? response.blob() : Promise.reject(new Error('Missing photo')),
      )
      .then(
        (data) => active && setPhoto(new File([data], 'Earthrise.jpg', { type: 'image/jpeg' })),
        // Show the unreadable state that a damaged attachment has.
        () => active && setPhoto(new File([], 'Earthrise.jpg', { type: 'image/jpeg' })),
      );
    return () => {
      active = false;
    };
  }, []);

  return (
    <Stack gap="small">
      <strong>Lunar Journal cover</strong>
      {photo ? <AttachmentPreview file={photo} /> : <Skeleton variant="image" />}
      <AttachmentPreview file={credit} />
    </Stack>
  );
}

export default {
  group: 'Data',
  render: CoverFiles,
  icon: 'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M16 8h1',
} satisfies Example;
