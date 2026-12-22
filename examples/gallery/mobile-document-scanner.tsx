import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import {
  Button,
  CornerPicker,
  FileInput,
  IconButton,
  isValidPage,
  Notice,
  type PageCorners,
} from '@slop2gether/react';
import { drawTurned, pageSize, projectPage, readPhoto } from './perspective';
import { drawPhoto, paper } from './spindle-receipt';

const inset: PageCorners = [
  { x: 5, y: 5 },
  { x: 95, y: 5 },
  { x: 95, y: 95 },
  { x: 5, y: 95 },
];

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
  .spindle-scan [data-heading],
  .spindle-scan [data-turn] {
    display: flex;
    align-items: center;
  }
  .spindle-scan [data-heading] {
    justify-content: space-between;
    min-block-size: var(--s2g-control-height);
  }
  .spindle-scan [data-turn] output {
    min-inline-size: 2.75rem;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .spindle-scan [data-source] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--s2g-space-2);
  }
  .spindle-scan [data-source] + p {
    font-size: var(--s2g-font-size-sm);
  }
  .spindle-scan [role=alert] {
    margin-block-end: var(--s2g-space-3);
  }
  .spindle-scan [data-result] {
    padding-block: var(--s2g-space-2);
    background: var(--s2g-surface-sunken);
  }
  .spindle-scan [data-result] canvas {
    display: block;
    inline-size: 90%;
    block-size: auto;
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
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<'opening' | 'error'>();
  const [local, setLocal] = useState<ImageData>();
  const [sample, setSample] = useState(true);
  const [receiptCorners, setReceiptCorners] = useState(paper);
  const [photoCorners, setPhotoCorners] = useState(inset);
  const [receiptTurns, setReceiptTurns] = useState(0);
  const [photoTurns, setPhotoTurns] = useState(0);
  const [preview, setPreview] = useState(false);
  const opening = status === 'opening';

  async function open(file: File) {
    setStatus('opening');
    try {
      setLocal(await readPhoto(file));
      setPhotoCorners(inset);
      setPhotoTurns(0);
      setSample(false);
      setPreview(false);
      setStatus(undefined);
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="spindle-scan">
      <style>{styles}</style>
      <div hidden>
        <FileInput
          ref={input}
          aria-label="Open photo"
          accept="image/*"
          onChange={({ currentTarget }) => {
            const file = currentTarget.files?.[0];
            currentTarget.value = '';
            if (file) void open(file);
          }}
        />
      </div>
      <div data-source="">
        <Button aria-busy={opening} aria-disabled={opening} onClick={() => input.current?.click()}>
          Open photo
        </Button>
        {local && (
          <Button
            aria-disabled={opening}
            onClick={() => {
              setSample(!sample);
              setPreview(false);
              setStatus(undefined);
            }}
          >
            {sample ? 'Use my photo' : 'Use sample'}
          </Button>
        )}
      </div>
      <p role="status">{opening ? 'Opening photo…' : 'Photos stay on this device.'}</p>
      {status === 'error' && (
        <Notice role="alert" variant="error" label="Couldn’t open this photo">
          Your selection is unchanged. Try a JPEG or PNG up to 50 megapixels.
        </Notice>
      )}
      <ScanEditor
        image={sample ? undefined : local}
        corners={sample ? receiptCorners : photoCorners}
        setCorners={sample ? setReceiptCorners : setPhotoCorners}
        turns={sample ? receiptTurns : photoTurns}
        setTurns={sample ? setReceiptTurns : setPhotoTurns}
        preview={preview}
        setPreview={setPreview}
      />
    </div>
  );
}

function ScanEditor({
  image,
  corners,
  setCorners,
  turns,
  setTurns,
  preview,
  setPreview,
}: {
  image?: ImageData;
  corners: PageCorners;
  setCorners: (value: PageCorners) => void;
  turns: number;
  setTurns: (value: number) => void;
  preview: boolean;
  setPreview: (value: boolean) => void;
}) {
  const initial = image ? inset : paper;
  const aligned = corners.every(({ x, y }, i) => x === initial[i].x && y === initial[i].y);
  const photo = useRef<HTMLCanvasElement>(null);
  const result = useRef<HTMLCanvasElement>(null);
  const page = useRef<HTMLCanvasElement>(null);
  const { width, height } =
    image && preview ? pageSize(image, corners) : { width: 900, height: 1200 };
  const size = turns % 2 ? { width: height, height: width } : { width, height };

  useLayoutEffect(() => {
    if (image) photo.current!.getContext('2d')!.putImageData(image, 0, 0);
    else drawPhoto(photo.current!);
  }, [image]);

  useLayoutEffect(() => {
    if (!preview) return;
    page.current = document.createElement('canvas');
    Object.assign(page.current, { width, height });
    projectPage(photo.current!, page.current, corners, 'page');
  }, [preview, corners, image, width, height]);

  useLayoutEffect(() => {
    if (preview) drawTurned(page.current!, result.current!, turns);
  }, [preview, corners, image, width, height, turns]);

  return (
    <>
      <div data-heading="">
        <h3 aria-live="polite">{preview ? 'Preview' : image ? 'Align page' : 'Align receipt'}</h3>
        {preview && <PageTurn turns={turns} setTurns={setTurns} />}
      </div>
      <p>
        {!preview
          ? 'Drag a corner or use the arrows.'
          : `${size.width} × ${size.height} px · ${image ? 'Estimated from edges' : 'Repair #0418'}`}
      </p>
      <div hidden={preview}>
        <CornerPicker
          label={image ? 'Page corners' : 'Receipt corners'}
          value={corners}
          onChange={setCorners}
        >
          <canvas
            ref={photo}
            width={image?.width ?? 1000}
            height={image?.height ?? 1200}
            role="img"
            aria-label={
              image
                ? 'Document photo from this device'
                : 'Spindle Cycle Works receipt at an angle on a green cutting mat'
            }
          />
        </CornerPicker>
      </div>
      {preview && (
        <div data-result="">
          <canvas
            ref={result}
            width={size.width}
            height={size.height}
            role="img"
            aria-label={
              image
                ? 'Straightened selection from your photo'
                : 'Straightened selection from repair receipt 0418, paid £46.50 on 16 November 2026'
            }
          />
        </div>
      )}
      <div data-actions="">
        {!preview && (
          <Button aria-disabled={aligned} onClick={() => setCorners(initial)}>
            Reset
          </Button>
        )}
        <Button
          variant={preview ? 'secondary' : 'primary'}
          aria-disabled={!isValidPage(corners)}
          onClick={() => setPreview(!preview)}
        >
          {preview ? 'Adjust corners' : 'Preview scan'}
        </Button>
        {preview && (
          <ScanDownload result={result} filename={image ? 'scan.png' : 'spindle-repair-0418.png'} />
        )}
      </div>
    </>
  );
}

function PageTurn({ turns, setTurns }: { turns: number; setTurns: (value: number) => void }) {
  const icon = <path d="M13 8.5a5 5 0 1 1-1.5-3.6L13 6.5M13 2.5v4H9" />;
  return (
    <div data-turn="" role="group" aria-label="Page rotation">
      <IconButton label="Rotate left" title="Rotate left" onClick={() => setTurns((turns + 3) % 4)}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <g transform="matrix(-1 0 0 1 16 0)">{icon}</g>
        </svg>
      </IconButton>
      <output>{turns * 90}°</output>
      <IconButton
        label="Rotate right"
        title="Rotate right"
        onClick={() => setTurns((turns + 1) % 4)}
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          {icon}
        </svg>
      </IconButton>
    </div>
  );
}

function ScanDownload({
  result,
  filename,
}: {
  result: RefObject<HTMLCanvasElement | null>;
  filename: string;
}) {
  const [status, setStatus] = useState<'encoding' | 'error'>();
  const encoding = status === 'encoding';

  function download() {
    const canvas = result.current;
    if (!canvas) return;
    setStatus('encoding');
    canvas.toBlob((blob) => {
      if (canvas !== result.current) return;
      if (!blob) {
        setStatus('error');
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      setStatus(undefined);
    }, 'image/png');
  }

  return (
    <>
      <Button variant="primary" aria-busy={encoding} aria-disabled={encoding} onClick={download}>
        Download PNG
      </Button>
      {status === 'error' && (
        <Notice role="alert" variant="error" label="Couldn’t create the PNG">
          Your scan is unchanged. Try downloading it again.
        </Notice>
      )}
    </>
  );
}
