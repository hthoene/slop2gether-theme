import { useLayoutEffect, useRef, useState } from 'react';
import { Button, CornerPicker, isValidPage } from '@slop2gether/react';
import { projectPage } from './perspective';
import { drawPhoto, paper } from './spindle-receipt';

const styles = `
  .spindle-scan {
    --s2g-control-height: 2.75rem;
    max-inline-size: 24rem;
    margin-inline: auto;
  }
  .spindle-scan h3 {
    margin: 0;
    font-size: var(--s2g-font-size-xl);
    line-height: var(--s2g-line-height-tight);
    font-weight: var(--s2g-weight-semibold);
  }
  .spindle-scan p {
    margin: var(--s2g-space-1) 0 var(--s2g-space-4);
    color: var(--s2g-text-secondary);
  }
  .spindle-scan [data-result] {
    padding-block: var(--s2g-space-2);
    background: var(--s2g-surface-sunken);
  }
  .spindle-scan [data-result] canvas {
    display: block;
    inline-size: 90%;
    margin-inline: auto;
  }
  .spindle-scan [data-actions] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--s2g-space-2);
    margin-block-start: var(--s2g-space-4);
    padding-block-end: env(safe-area-inset-bottom, 0px);
  }
  .spindle-scan [data-variant=primary] {
    flex: 1 1 auto;
  }
`;

export function MobileDocumentScanner() {
  const [corners, setCorners] = useState(paper);
  const [preview, setPreview] = useState(false);
  const aligned = corners.every(({ x, y }, i) => x === paper[i].x && y === paper[i].y);
  const photo = useRef<HTMLCanvasElement>(null);
  const result = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    drawPhoto(photo.current!);
  }, []);

  useLayoutEffect(() => {
    if (preview) projectPage(photo.current!, result.current!, corners, 'page');
  }, [preview, corners]);

  return (
    <div className="spindle-scan">
      <style>{styles}</style>
      <h3 aria-live="polite">{preview ? 'Scan preview' : 'Align receipt'}</h3>
      <p>{preview ? 'Spindle Cycle Works · Repair #0418' : 'Drag a corner or use the arrows.'}</p>
      <div hidden={preview}>
        <CornerPicker label="Receipt corners" value={corners} onChange={setCorners}>
          <canvas
            ref={photo}
            width={1000}
            height={1200}
            role="img"
            aria-label="Spindle Cycle Works receipt at an angle on a green cutting mat"
          />
        </CornerPicker>
      </div>
      <div data-result="" hidden={!preview}>
        <canvas
          ref={result}
          width={900}
          height={1200}
          role="img"
          aria-label="Straightened selection from repair receipt 0418, paid £46.50 on 16 November 2026"
        />
      </div>
      <div data-actions="">
        {!preview && (
          <Button aria-disabled={aligned} onClick={() => setCorners(paper)}>
            Reset
          </Button>
        )}
        <Button
          variant="primary"
          aria-disabled={!isValidPage(corners)}
          onClick={() => setPreview(!preview)}
        >
          {preview ? 'Adjust corners' : 'Preview scan'}
        </Button>
      </div>
    </div>
  );
}
