import { useState } from 'react';
import { Button } from '@slop2gether/react/button';
import { Divider } from '@slop2gether/react/divider';
import { Progress } from '@slop2gether/react/progress';
import { Stack } from '@slop2gether/react/stack';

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
