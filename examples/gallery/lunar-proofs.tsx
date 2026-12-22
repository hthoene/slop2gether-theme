import { useEffect, useRef, useState } from 'react';
import { originalCrop, photoCropRect, type PhotoCropValue } from '@slop2gether/react';
import { photoCropStyles } from '@slop2gether/theme/components/photo-crop.mjs';
import { downloadCrop, loadPhoto } from './photo-export';
import { photoFilter, proofPresets } from './photo-tools';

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

function release(urls: Set<string>) {
  urls.forEach((url) => URL.revokeObjectURL(url));
  urls.clear();
}

function photoTitle(name: string, titles: Set<string>) {
  const base = name.replace(/\.[^.]+$/, '') || name;
  let title = base;
  for (let index = 2; titles.has(title); index++) title = `${base} (${index})`;
  titles.add(title);
  return title;
}

async function readSelection(files: File[], titles: Set<string>, batch: Set<string>) {
  const added: Photo[] = [];
  const failed: string[] = [];

  // Decode one full-size photo at a time and publish the selection in a single update.
  for (const file of files) {
    if (file.type === 'image/svg+xml') {
      failed.push(file.name);
      continue;
    }
    const src = URL.createObjectURL(file);
    batch.add(src);
    const image = await loadPhoto(src).catch(() => null);
    if (!batch.has(src)) return;
    if (!image?.naturalWidth || !image.naturalHeight) {
      URL.revokeObjectURL(src);
      batch.delete(src);
      failed.push(file.name);
      continue;
    }

    const title = photoTitle(file.name, titles);
    added.push({
      src,
      title,
      alt: title,
      width: image.naturalWidth,
      height: image.naturalHeight,
    });
  }

  return { added, failed };
}

type ImportStatus = { opening: boolean; added: number; failed: string[] };
const idle: ImportStatus = { opening: false, added: 0, failed: [] };

export function usePhotoLibrary(onOpen: () => void) {
  const [photo, setPhoto] = useState(samples[0]);
  const [photos, setPhotos] = useState(samples);
  const [favorites, setFavorites] = useState(new Set<string>());
  const [filtered, setFiltered] = useState(false);
  const [reference, setReference] = useState<Photo>();
  const choices = reference ? photos.filter((item) => item !== reference) : photos;
  const visible = filtered ? choices.filter(({ src }) => favorites.has(src)) : choices;
  const favoriteCount = favorites.size - (reference && favorites.has(reference.src) ? 1 : 0);
  const [status, setStatus] = useState(idle);
  const urls = useRef(new Set<string>());
  const pending = useRef(new Set<string>());

  useEffect(() => {
    const active = urls.current;
    return () => {
      release(pending.current);
      release(active);
    };
  }, []);

  function comparePhotos(enabled: boolean) {
    if (!enabled) {
      setReference(undefined);
      return;
    }
    const index = visible.indexOf(photo);
    const candidate = visible[index + 1] ?? visible[index - 1];
    if (!candidate) return;
    setReference(photo);
    setPhoto(candidate);
  }

  function swap() {
    if (!reference) return;
    if (!favorites.has(reference.src)) setFiltered(false);
    setReference(photo);
    setPhoto(reference);
  }

  function filter(onlyFavorites: boolean) {
    if (onlyFavorites && !favorites.has(photo.src)) {
      const first = choices.find(({ src }) => favorites.has(src));
      if (!first) return;
      setPhoto(first);
    }
    setFiltered(onlyFavorites);
  }

  function toggleFavorite(item: Photo) {
    const next = new Set(favorites);
    if (!next.delete(item.src)) next.add(item.src);
    setFavorites(next);
    if (!filtered || item === reference) return;
    if (visible.length === 1) setFiltered(false);
    else if (item === photo) {
      const index = visible.indexOf(item);
      setPhoto(visible[index + 1] ?? visible[index - 1]);
    }
  }

  function open(photo: Photo) {
    release(pending.current);
    setStatus(idle);
    setPhoto(photo);
    onOpen();
  }

  async function openFiles(files: File[]) {
    release(pending.current);
    const batch = new Set<string>();
    pending.current = batch;
    setStatus({ ...idle, opening: true });
    const titles = new Set(photos.map((item) => item.title));
    const result = await readSelection(files, titles, batch);
    if (!result || pending.current !== batch) return;
    const { added, failed } = result;

    batch.forEach((url) => urls.current.add(url));
    batch.clear();
    if (added.length) {
      setFiltered(false);
      setPhotos((list) => [...added, ...list]);
    }
    if (files.length === 1 && added.length) open(added[0]);
    else setStatus({ opening: false, added: added.length, failed });
  }

  return {
    photo,
    visible,
    total: choices.length,
    favoriteCount,
    reference,
    comparePhotos,
    swap,
    open,
    openFiles,
    status,
    favorites,
    filtered,
    filter,
    toggleFavorite,
  };
}

const neutral: Edit = {
  values: proofPresets.Neutral,
  crop: originalCrop,
};

type History = { steps: Edit[]; index: number; custom?: Edit['values'] };
const original: History = { steps: [neutral], index: 0 };

function matches(a: Record<string, number>, b: Record<string, number>) {
  return Object.keys(a).every((key) => a[key] === b[key]);
}

function presetName(values: Edit['values']) {
  return Object.entries(proofPresets).find(([, preset]) => matches(preset, values))?.[0];
}

export function usePhotoHistory(src: string) {
  const [histories, setHistories] = useState<Record<string, History>>({
    'earthrise/apollo8.jpg': {
      steps: [neutral, { ...neutral, values: proofPresets.Vivid }],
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

  function save(steps: Edit[], index: number) {
    const { values } = steps[index];
    const custom = presetName(values) ? (gesture.current ?? history).custom : values;
    setHistories((all) => ({ ...all, [src]: { steps, index, custom } }));
  }

  function change(edit: Edit) {
    // Rebuild from the start of the gesture so returning to it also restores the redo steps.
    const base = gesture.current ?? history;
    const { steps, index } = base;
    const before = steps[index];
    if (matches(before.values, edit.values) && matches(before.crop, edit.crop)) {
      setHistories((all) => ({ ...all, [src]: base }));
    } else {
      save([...steps.slice(0, index + 1), edit], index + 1);
    }
  }

  function copy(title: string) {
    setCopied({ title, values: { ...current(src).values } });
  }

  function apply(values: Edit['values']) {
    end();
    change({ ...current(src), values });
  }

  function paste() {
    if (copied) apply(copied.values);
  }

  function move(delta: number) {
    end();
    const index = history.index + delta;
    if (!history.steps[index]) return;
    save(history.steps, index);
  }

  return {
    preset: presetName(current(src).values) ?? 'Custom',
    custom: history.custom,
    current,
    begin,
    end,
    change,
    apply,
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

export async function downloadProof({ src, title }: Photo, { crop, values }: Edit) {
  const image = await loadPhoto(src);
  const filename = src.startsWith('blob:')
    ? title + '-edited.png'
    : title.toLowerCase().replaceAll(' ', '-') + '.png';
  downloadCrop(image, crop, filename, values);
}

export function Proof({ photo, edit, lazy }: { photo: Photo; edit: Edit; lazy?: boolean }) {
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
          loading={lazy ? 'lazy' : 'eager'}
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
