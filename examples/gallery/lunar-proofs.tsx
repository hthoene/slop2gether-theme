import { useEffect, useRef, useState } from 'react';
import { originalCrop, photoCropRect, type PhotoCropValue } from '@slop2gether/react';
import { photoCropStyles } from '@slop2gether/theme/components/photo-crop.mjs';
import { downloadCrop } from './photo-export';
import { photoFilter } from './photo-tools';

export const samples = [
  {
    title: 'Earthrise',
    src: 'earthrise/apollo8.jpg',
    width: 1041,
    height: 1000,
    alt: 'Blue Earth rising above a sloping lunar horizon',
  },
  {
    title: 'First frame',
    src: 'earthrise/first-frame.jpg',
    width: 720,
    height: 480,
    alt: 'A black and white glimpse of Earth behind the Moon',
  },
  {
    title: 'Solar wind',
    src: 'apollo/aldrin.jpg',
    width: 800,
    height: 803,
    alt: 'Buzz Aldrin beside a foil collector in front of the lunar module',
  },
  {
    title: 'Bootprint',
    src: 'apollo/bootprint.jpg',
    width: 800,
    height: 643,
    alt: 'Ridges of a single bootprint pressed into lunar soil',
  },
  {
    title: 'Eagle',
    src: 'apollo/eagle.jpg',
    width: 800,
    height: 808,
    alt: 'Earth high above the gold foil and white panels of the lunar module',
  },
  {
    title: 'In orbit',
    src: 'apollo/horizon.jpg',
    width: 800,
    height: 800,
    alt: 'A half-lit Earth over the cratered far side of the Moon',
  },
];

export type Photo = (typeof samples)[number];
export type Edit = { values: Record<string, number>; crop: PhotoCropValue };

export function usePhotoLibrary(onOpen: () => void) {
  const [photo, setPhoto] = useState(samples[0]);
  const [photos, setPhotos] = useState(samples);
  const [status, setStatus] = useState<'idle' | 'opening' | 'failed'>('idle');
  const urls = useRef(new Set<string>());
  const pending = useRef<string | undefined>(undefined);

  useEffect(() => {
    const active = urls.current;
    return () => {
      pending.current = undefined;
      active.forEach((url) => URL.revokeObjectURL(url));
      active.clear();
    };
  }, []);

  function cancelPending() {
    if (!pending.current) return;
    URL.revokeObjectURL(pending.current);
    urls.current.delete(pending.current);
    pending.current = undefined;
  }

  function open(photo: Photo) {
    cancelPending();
    setStatus('idle');
    setPhoto(photo);
    onOpen();
  }

  async function openFile(file: File) {
    cancelPending();
    const src = URL.createObjectURL(file);
    pending.current = src;
    urls.current.add(src);
    setStatus('opening');
    const image = new Image();
    image.src = src;
    const decoded = await image.decode().then(
      () => true,
      () => false,
    );
    if (pending.current !== src) return;
    const { naturalWidth: width, naturalHeight: height } = image;
    if (!decoded || !width || !height || file.type === 'image/svg+xml') {
      cancelPending();
      setStatus('failed');
      return;
    }

    pending.current = undefined;
    const title = file.name.replace(/\.[^.]+$/, '') || file.name;
    const photo = { src, title, alt: title, width, height };
    setPhotos((list) => [photo, ...list]);
    open(photo);
  }

  return { photo, photos, open, openFile, status };
}

const neutral: Edit = {
  values: { brightness: 0, contrast: 0, saturate: 0 },
  crop: originalCrop,
};

type History = { steps: Edit[]; index: number };
const original: History = { steps: [neutral], index: 0 };

function matches(a: Record<string, number>, b: Record<string, number>) {
  return Object.keys(a).every((key) => a[key] === b[key]);
}

export function usePhotoHistory(src: string) {
  const [histories, setHistories] = useState<Record<string, History>>({
    'earthrise/apollo8.jpg': {
      steps: [neutral, { ...neutral, values: { brightness: -15, contrast: 12, saturate: 45 } }],
      index: 1,
    },
  });
  const [copied, setCopied] = useState<{ title: string; values: Edit['values'] }>();
  const history = histories[src] ?? original;
  const gesture = useRef<History | null>(null);

  function current(source: string) {
    const { steps, index } = histories[source] ?? original;
    return steps[index];
  }

  function begin() {
    gesture.current = history;
  }

  function end() {
    gesture.current = null;
  }

  function change(edit: Edit) {
    // Rebuild from the start of the gesture so returning to it also restores the redo steps.
    const base = gesture.current ?? history;
    const { steps, index } = base;
    const before = steps[index];
    const next =
      matches(before.values, edit.values) && matches(before.crop, edit.crop)
        ? base
        : { steps: [...steps.slice(0, index + 1), edit], index: index + 1 };
    setHistories((all) => ({ ...all, [src]: next }));
  }

  function copy(title: string) {
    setCopied({ title, values: { ...current(src).values } });
  }

  function paste() {
    if (!copied) return;
    end();
    change({ ...current(src), values: copied.values });
  }

  function move(delta: number) {
    end();
    const index = history.index + delta;
    if (!history.steps[index]) return;
    setHistories((all) => ({ ...all, [src]: { ...history, index } }));
  }

  return {
    current,
    begin,
    end,
    change,
    move,
    copy,
    paste,
    copiedFrom: copied?.title,
    canPaste: !!copied && !matches(current(src).values, copied.values),
    canUndo: history.index > 0,
    canRedo: history.index < history.steps.length - 1,
  };
}

export function isEdited({ values, crop }: Edit) {
  return (
    Object.values(values).some(Boolean) ||
    crop.rotation !== 0 ||
    crop.ratio !== 0 ||
    crop.zoom !== 100
  );
}

declare const cropPhotos: Record<string, string>;

export async function downloadProof({ src, title }: Photo, { crop, values }: Edit) {
  const image = new Image();
  image.src = typeof cropPhotos === 'undefined' ? src : (cropPhotos[src] ?? src);
  await image.decode();
  const filename = src.startsWith('blob:')
    ? title + '-edited.png'
    : title.toLowerCase().replaceAll(' ', '-') + '.png';
  downloadCrop(image, crop, filename, values);
}

export function Proof({ photo, edit }: { photo: Photo; edit: Edit }) {
  const { width, height, src, alt } = photo;
  const { crop, values } = edit;
  const rect = photoCropRect(width, height, crop);
  const { image } = photoCropStyles(width, crop.rotation, rect);
  const ratio = rect.width / rect.height;

  return (
    <span
      className="lunar-proof"
      style={{ display: 'grid', containerType: 'size', placeItems: 'center', inlineSize: '100%' }}
    >
      <span
        style={{
          position: 'relative',
          overflow: 'clip',
          aspectRatio: String(ratio),
          width: `min(100cqw, ${100 * ratio}cqh)`,
        }}
      >
        <img
          src={src}
          alt={alt}
          style={{
            ...image,
            position: 'absolute',
            maxWidth: 'none',
            height: 'auto',
            filter: photoFilter(values),
          }}
        />
      </span>
    </span>
  );
}
