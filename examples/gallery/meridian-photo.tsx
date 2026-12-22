import { useId, useRef, useState } from 'react';
import { Button, FocalPointPicker, FormField, Notice, TextField } from '@slop2gether/react';
import type { Slide } from './meridian-slides';

async function readPhoto(file: File) {
  const src = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.onabort = reject;
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = src;
  await image.decode();
  if (!image.naturalWidth || !image.naturalHeight) throw new Error('Empty image');
  return src;
}

type Status = 'reading' | 'error' | undefined;

export function SlidePhoto({
  slide,
  edit,
}: {
  slide: Slide;
  edit: (changes: Partial<Slide>) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const { id, image } = slide;
  if (!image) return null;
  const status = statuses[id];

  async function replace(file: File) {
    const report = (state: Status) => setStatuses((current) => ({ ...current, [id]: state }));
    report('reading');
    try {
      const src = await readPhoto(file);
      edit({ image: { src, alt: '', focus: { x: 50, y: 50 } } });
      report(undefined);
    } catch {
      report('error');
    }
  }

  return (
    <div className="meridian-photo">
      <div className="meridian-source">
        <strong>Slide photo</strong>
        <input
          ref={input}
          type="file"
          hidden
          accept="image/*"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            if (file) void replace(file);
          }}
        />
        <Button
          aria-describedby={status === 'error' ? errorId : undefined}
          aria-disabled={status === 'reading'}
          aria-busy={status === 'reading'}
          onClick={() => input.current?.click()}
        >
          Replace photo
        </Button>
      </div>
      {status === 'error' && (
        <Notice id={errorId} role="alert" variant="error" label="Could not read the photo">
          The slide still uses the previous image. Try a JPEG, PNG or WebP file.
        </Notice>
      )}
      <FocalPointPicker
        label="Focus point"
        value={image.focus}
        onChange={(focus) => edit({ image: { ...image, focus } })}
      >
        <img src={image.src} alt="" draggable={false} />
      </FocalPointPicker>
      {!image.credit && (
        <FormField label="Alternative text">
          <TextField
            placeholder="Describe the photo"
            value={image.alt}
            onChange={(event) => edit({ image: { ...image, alt: event.target.value } })}
          />
        </FormField>
      )}
    </div>
  );
}

export const photoStyles = `
  .meridian-photo {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--s2g-space-3);
    font-size: var(--s2g-font-size-sm);
  }
  .meridian-source {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--s2g-space-1);
  }
  .meridian-photo .s2g-focal-point-picker { justify-content: center; }
  .meridian-photo .s2g-focal-point-picker > [data-image] {
    flex: 0 1 auto;
    max-inline-size: min(100%, 9rem);
  }
  .meridian-photo .s2g-focal-point-picker > [data-image] > img {
    inline-size: auto;
    max-inline-size: 100%;
    max-block-size: 12rem;
  }
`;
