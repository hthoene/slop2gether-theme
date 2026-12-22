import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import {
  Button,
  CornerPicker,
  FileInput,
  isValidPage,
  Notice,
  type PageCorners,
} from '@slop2gether/react';
import { pageSize, projectPage, readPhoto } from './perspective';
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
  const [preview, setPreview] = useState(false);
  const opening = status === 'opening';

  async function open(file: File) {
    setStatus('opening');
    try {
      setLocal(await readPhoto(file));
      setPhotoCorners(inset);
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
  preview,
  setPreview,
}: {
  image?: ImageData;
  corners: PageCorners;
  setCorners: (value: PageCorners) => void;
  preview: boolean;
  setPreview: (value: boolean) => void;
}) {
  const initial = image ? inset : paper;
  const aligned = corners.every(({ x, y }, i) => x === initial[i].x && y === initial[i].y);
  const photo = useRef<HTMLCanvasElement>(null);
  const result = useRef<HTMLCanvasElement>(null);
  const size = image && preview ? pageSize(image, corners) : { width: 900, height: 1200 };

  useLayoutEffect(() => {
    if (image) photo.current!.getContext('2d')!.putImageData(image, 0, 0);
    else drawPhoto(photo.current!);
  }, [image]);

  useLayoutEffect(() => {
    if (preview) projectPage(photo.current!, result.current!, corners, 'page');
  }, [preview, corners, image]);

  return (
    <>
      <h3 aria-live="polite">
        {preview ? 'Scan preview' : image ? 'Align page' : 'Align receipt'}
      </h3>
      <p>
        {!preview
          ? 'Drag a corner or use the arrows.'
          : image
            ? `${size.width} × ${size.height} px · Estimated from edges`
            : 'Spindle Cycle Works · Repair #0418'}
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
