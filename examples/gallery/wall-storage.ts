import { sampleDay, type Book, type Gap, type Server, type Version } from './wall-book';

const phoneKey = 's2g-gallery-wall-survey-phone-v1';
const sharedKey = 's2g-gallery-wall-survey-shared-v1';
const draftKey = 's2g-gallery-wall-survey-drafts-v1';

export type Demo = {
  online: boolean;
  /** The entry whose next transfer fails, or any entry. */
  fail?: string;
  /** The most characters that fit once the demo fills the phone. */
  limit?: number;
};
export type World = { book: Book; server: Server; demo: Demo };

export type Draft = {
  gap: Omit<Gap, 'metres' | 'width'>;
  metres: string;
  width: string;
  /** The version this edit started from, so a later one is never replaced unseen. */
  base?: Version;
};
export type Drafts = Readonly<Record<string, Draft>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    // Damaged or blocked storage starts the sample day again.
    return null;
  }
}

const sameAsShown = '=';

/** Stores a picture once, although an entry and its base usually show the same one. */
function packBook(book: Book) {
  const entries = book.entries.map((entry) => {
    const { gap, base } = entry;
    if (!base?.gap?.picture || base.gap.picture !== gap?.picture) return entry;
    return { ...entry, base: { ...base, gap: { ...base.gap, picture: sameAsShown } } };
  });
  return JSON.stringify({ ...book, entries });
}

function unpackBook(book: Book): Book {
  const entries = book.entries.map((entry) => {
    const { gap, base } = entry;
    if (base?.gap?.picture !== sameAsShown) return entry;
    return { ...entry, base: { ...base, gap: { ...base.gap, picture: gap?.picture } } };
  });
  return { ...book, entries };
}

export function loadWorld(): World {
  const book = read(phoneKey);
  const shared = read(sharedKey);
  if (isRecord(book) && Array.isArray(book.entries) && Array.isArray(book.decisions)) {
    if (isRecord(shared) && isRecord(shared.server) && isRecord(shared.demo)) {
      // Only this example writes these keys, so the outline is enough to recognise its data.
      return { ...(shared as Pick<World, 'server' | 'demo'>), book: unpackBook(book as Book) };
    }
  }
  return { ...sampleDay(), demo: { online: false, fail: 'f64' } };
}

export const phoneSize = (book: Book) => packBook(book).length;

/** Returns false when the phone has no room. The previous state then stays in storage. */
export function saveWorld({ book, server, demo }: World) {
  const phone = packBook(book);
  if (demo.limit !== undefined && phone.length > demo.limit) return false;
  try {
    localStorage.setItem(sharedKey, JSON.stringify({ server, demo }));
    localStorage.setItem(phoneKey, phone);
    return true;
  } catch {
    return false;
  }
}

export function loadDrafts(): Drafts {
  const drafts = read(draftKey);
  return isRecord(drafts) ? (drafts as Drafts) : {};
}

export function saveDrafts(drafts: Drafts, room: number) {
  const text = JSON.stringify(drafts);
  try {
    const stored = (localStorage.getItem(draftKey) ?? '{}').length;
    if (text.length > Math.max(stored, room)) return false;
    localStorage.setItem(draftKey, text);
    return true;
  } catch {
    return false;
  }
}

export function resetWallSurvey() {
  for (const key of [phoneKey, sharedKey, draftKey]) {
    try {
      localStorage.removeItem(key);
    } catch {
      // The gallery also remounts the example to reset its in-memory state.
    }
  }
}

export function followWorld(onChange: () => void) {
  const follow = ({ key }: StorageEvent) => key === phoneKey && onChange();
  window.addEventListener('storage', follow);
  return () => window.removeEventListener('storage', follow);
}
