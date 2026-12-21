import { useState } from 'react';
import { Button, Divider, Progress, Stack } from '@slop2gether/react';

export function ProgressDemo() {
  const [files, setFiles] = useState(6);
  const [scanned, setScanned] = useState(false);

  return (
    <Stack>
      <Progress
        label="File upload"
        value={files}
        max={10}
        formatValue={(value, max) => `${value} of ${max}`}
      />
      <Button onClick={() => setFiles(files === 10 ? 0 : files + 1)}>
        {files === 10 ? 'Reset upload' : 'Upload next file'}
      </Button>
      <Divider />
      <Progress
        label="File scan"
        value={scanned ? 1 : undefined}
        indeterminateLabel="Scanning…"
        formatValue={() => 'Complete'}
      />
      <Button onClick={() => setScanned(!scanned)}>
        {scanned ? 'Restart scan' : 'Finish scan'}
      </Button>
    </Stack>
  );
}
