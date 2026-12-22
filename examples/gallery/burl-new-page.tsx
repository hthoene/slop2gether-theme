import { useId, useRef, useState, type RefObject } from 'react';
import { Button, Dialog, SegmentedControl } from '@slop2gether/react';
import {
  newPage,
  photoFormat,
  rulings,
  tints,
  type Page,
  type PageFormat,
  type Paper,
} from './burl-book';
import { BurlIcon } from './burl-icons';
import { rememberPhoto, rulingInk, rulingPath, rulingWidth } from './burl-paper';
import { failureOf, savePhoto } from './burl-storage';

const rulingLabels = { plain: 'Plain', dots: 'Dots', lines: 'Lines', squares: 'Squares' };
const longestSide = 1800;

/** Turns the photo upright and makes it small enough to keep many of them on a phone. */
async function preparePhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, longestSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.86),
  );
  if (!blob) throw new Error('No picture');
  return { blob, width: canvas.width, height: canvas.height };
}

function PaperChoice({ paper, choose }: { paper: Paper; choose: (paper: Paper) => void }) {
  const group = useId();
  return (
    <fieldset className="burl-papers">
      <legend>Paper</legend>
      {rulings.map((ruling) => (
        <label key={ruling}>
          <input
            type="radio"
            name={group}
            checked={paper.ruling === ruling}
            onChange={() => choose({ ...paper, ruling })}
          />
          <svg
            viewBox="0 0 200 200"
            aria-hidden="true"
            style={{ backgroundColor: tints[paper.tint].color }}
          >
            <path
              d={rulingPath({ ...paper, ruling }, 200, 200)}
              stroke={rulingInk.color}
              strokeOpacity={0.55}
              strokeWidth={rulingWidth({ ...paper, ruling }) * 1.8}
              strokeLinecap="round"
            />
          </svg>
          <span>{rulingLabels[ruling]}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function NewPageDialog({
  dialog,
  count,
  create,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  count: number;
  create: (page: Page) => void;
}) {
  const title = useId();
  const file = useRef<HTMLInputElement>(null);
  const [paper, setPaper] = useState<Paper>({ tint: 'cream', ruling: 'plain' });
  const [format, setFormat] = useState<PageFormat>('upright');
  const [problem, setProblem] = useState('');
  const [reading, setReading] = useState(false);
  const name = `Page ${count + 1}`;

  function finish(page: Page) {
    setProblem('');
    dialog.current?.close();
    create(page);
  }

  async function usePicture(picked?: File) {
    if (!picked) return;
    setReading(true);
    setProblem('');
    try {
      const { blob, ...size } = await preparePhoto(picked);
      const key = `photo-${Date.now().toString(36)}`;
      rememberPhoto(key, blob);
      try {
        await savePhoto(key, blob);
      } catch (error) {
        const full = failureOf(error) === 'full';
        setProblem(
          full
            ? 'There is no room for this photo on the device. Delete a page first.'
            : 'This browser does not keep photos here. A private window may be the reason.',
        );
        return;
      }
      const photo = { source: key, own: true, opacity: 1 };
      finish(newPage(name, { ...paper, ruling: 'plain' }, photoFormat(size), photo));
    } catch {
      setProblem(`${picked.name} can't be opened as a picture. Choose a JPEG, PNG or WebP file.`);
    } finally {
      setReading(false);
    }
  }

  return (
    <Dialog ref={dialog} placement="bottom" stickyHeader aria-labelledby={title}>
      <div className="s2g-dialog-header">
        <h2 className="s2g-dialog-title" id={title}>
          New page
        </h2>
        <Button onClick={() => dialog.current?.requestClose()}>Cancel</Button>
      </div>
      <div className="s2g-dialog-body burl-new">
        <PaperChoice paper={paper} choose={setPaper} />
        <div className="burl-new-row">
          <SegmentedControl
            label="Paper color"
            value={paper.tint}
            onValueChange={(tint) => setPaper({ ...paper, tint: tint as Paper['tint'] })}
            items={Object.entries(tints).map(([value, { label }]) => ({ value, label }))}
          />
          <SegmentedControl
            label="Format"
            value={format}
            onValueChange={(value) => setFormat(value as PageFormat)}
            items={[
              { value: 'upright', label: 'Upright' },
              { value: 'across', label: 'Sideways' },
            ]}
          />
        </div>
        <Button variant="primary" onClick={() => finish(newPage(name, paper, format))}>
          Start drawing
        </Button>
        <Button aria-busy={reading} onClick={() => !reading && file.current?.click()}>
          <BurlIcon name="photo" />
          Draw over a photo
        </Button>
        <p>The photo stays on this device. Its page takes the shape of the photo.</p>
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            void usePicture(event.currentTarget.files?.[0]);
            event.currentTarget.value = '';
          }}
        />
        <p role="alert">{problem}</p>
      </div>
    </Dialog>
  );
}
