import { useEffect, useState } from 'react';
import { parseSignature } from '@slop2gether/react';
import {
  isComplete,
  isFinished,
  newHandover,
  partyIds,
  points,
  type Checks,
  type Difference,
  type Handover,
  type Photo,
  type PointId,
  type Signed,
  type View,
} from './bass-loan';
import { readPhoto } from './perspective';

const storageKey = 's2g-gallery-bass-handover-v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function loadPhotos(saved: unknown) {
  const photos: Record<string, Photo> = {};
  if (!isRecord(saved)) return photos;
  for (const [id, photo] of Object.entries(saved)) {
    if (!isRecord(photo)) continue;
    const { src, width, height } = photo;
    if (typeof src !== 'string' || !src.startsWith('data:image/jpeg;base64,')) continue;
    if (typeof width === 'number' && typeof height === 'number') {
      photos[id] = { src, width, height };
    }
  }
  return photos;
}

function loadDifference(saved: unknown, photos: Record<string, Photo>): Difference | undefined {
  if (!isRecord(saved) || typeof saved.note !== 'string') return;
  const { note, photo, x, y } = saved;
  return {
    note,
    ...(typeof photo === 'string' && photos[photo] && { photo }),
    ...(typeof x === 'number' && typeof y === 'number' && { x, y }),
  };
}

function loadSigned(saved: unknown): Signed | undefined {
  if (!isRecord(saved) || !isRecord(saved.value)) return;
  const { at, agreed, value } = saved;
  if (typeof at !== 'string' || typeof agreed !== 'string') return;
  const drawn = parseSignature(JSON.stringify({ method: 'draw', strokes: value.strokes }));
  const name = typeof value.name === 'string' ? value.name : '';
  const method = value.method === 'type' ? 'type' : 'draw';
  return { at, agreed, value: { method, name, strokes: drawn?.strokes ?? [] } };
}

function load(): Handover {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
    if (!isRecord(saved) || !isRecord(saved.checks) || !isRecord(saved.signed)) return newHandover;
    const photos = loadPhotos(saved.photos);
    const checks: Checks = {};
    for (const { id } of points) {
      const check = saved.checks[id];
      if (!isRecord(check) || (check.answer !== 'same' && check.answer !== 'different')) continue;
      const difference = loadDifference(check.difference, photos);
      checks[id] = { answer: check.answer, difference };
    }
    const signed: Handover['signed'] = {};
    for (const party of partyIds) signed[party] = loadSigned(saved.signed[party]);
    const open = points.find(({ id }) => id === saved.open)?.id;
    const view = (['check', 'sign', 'record'] as const).find((name) => name === saved.view);
    const finished = saved.finished === true;
    return { view: view ?? 'overview', open, checks, photos, signed, finished };
  } catch {
    return newHandover;
  }
}

/** Returns false when the photos no longer fit. The entries themselves are still kept. */
function save(state: Handover) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ ...state, photos: {} }));
    } catch {
      // Without storage the handover stays in memory until the page closes.
    }
    return false;
  }
}

export function resetHandover() {
  try {
    sessionStorage.removeItem(storageKey);
  } catch {
    // The gallery also remounts the example to reset its in-memory state.
  }
}

export async function takePhoto(file: File): Promise<Photo> {
  const image = await readPhoto(file);
  const source = document.createElement('canvas');
  Object.assign(source, { width: image.width, height: image.height });
  source.getContext('2d')!.putImageData(image, 0, 0);
  const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  Object.assign(canvas, { width, height });
  canvas.getContext('2d')!.drawImage(source, 0, 0, width, height);
  return { src: canvas.toDataURL('image/jpeg', 0.75), width, height };
}

function reachable(state: Handover): View {
  if (state.view === 'record' && !isFinished(state)) return 'sign';
  return state.view;
}

export function useHandover() {
  const [state, setState] = useState(load);
  const [stored, setStored] = useState(true);
  useEffect(() => setStored(save(state)), [state]);
  const reached = reachable(state);
  const view = reached === 'sign' && !isComplete(state.checks) ? 'check' : reached;

  function update(change: Partial<Handover>) {
    setState((current) => ({ ...current, ...change }));
  }

  function mark(ids: readonly PointId[], answer: 'same' | undefined) {
    setState((current) => {
      const checks = { ...current.checks };
      for (const id of ids) {
        const difference = checks[id]?.difference;
        if (answer) checks[id] = { answer, difference };
        else delete checks[id];
      }
      return { ...current, checks };
    });
  }

  function describe(id: PointId, change: Partial<Difference>) {
    setState((current) => {
      const difference = { note: '', ...current.checks[id]?.difference, ...change };
      const checks = { ...current.checks, [id]: { answer: 'different', difference } as const };
      return { ...current, checks };
    });
  }

  return { state: { ...state, view }, stored, update, mark, describe };
}

export type HandoverStore = ReturnType<typeof useHandover>;
