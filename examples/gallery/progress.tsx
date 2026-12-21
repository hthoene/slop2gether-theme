import { useState } from 'react';
import { Button, Progress } from '@slop2gether/react';

export function ProgressDemo() {
  const [files, setFiles] = useState(6);
  const [scanned, setScanned] = useState(false);

  return (
    <div className="field-demo">
      <Progress
        label="File upload"
        value={files}
        max={10}
        formatValue={(value, max) => `${value} of ${max}`}
      />
      <Button onClick={() => setFiles(files === 10 ? 0 : files + 1)}>
        {files === 10 ? 'Reset upload' : 'Upload next file'}
      </Button>
      <Progress
        label="File scan"
        value={scanned ? 1 : undefined}
        indeterminateLabel="Scanning…"
        formatValue={() => 'Complete'}
      />
      <Button onClick={() => setScanned(!scanned)}>
        {scanned ? 'Restart scan' : 'Finish scan'}
      </Button>
    </div>
  );
}
