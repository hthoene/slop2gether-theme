import { useState } from 'react';
import { Button, Progress } from '@slop2gether/react';

export function ProgressDemo() {
  const [files, setFiles] = useState(6);
  const [scanned, setScanned] = useState(false);

  return (
    <div className="field-demo">
      <div className="row">
        <label htmlFor="upload">File upload</label>
        <span>{files} of 10</span>
      </div>
      <Progress id="upload" value={files} max={10} />
      <Button onClick={() => setFiles(files === 10 ? 0 : files + 1)}>
        {files === 10 ? 'Reset upload' : 'Upload next file'}
      </Button>
      <div className="row">
        <label htmlFor="scan">File scan</label>
        <span>{scanned ? 'Complete' : 'Running'}</span>
      </div>
      <Progress id="scan" value={scanned ? 1 : undefined} />
      <Button onClick={() => setScanned(!scanned)}>
        {scanned ? 'Restart scan' : 'Finish scan'}
      </Button>
    </div>
  );
}
