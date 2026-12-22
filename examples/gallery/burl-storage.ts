import type { Page } from './burl-book';

const databaseName = 's2g-gallery-sketchbook';

/** Order and preferences. Pages that nobody changed are drawn again instead of stored. */
export type Desk = {
  order: readonly string[];
  side: 'left' | 'right';
  fingers: 'auto' | 'draw' | 'move';
};

export type Failure = 'full' | 'unavailable';

let opening: Promise<IDBDatabase> | undefined;

function open() {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      for (const store of ['pages', 'photos', 'desk']) request.result.createObjectStore(store);
    };
    request.onsuccess = () => {
      // Another tab may want to reset the example.
      request.result.onversionchange = () => {
        request.result.close();
        opening = undefined;
      };
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  }).catch((error: unknown) => {
    opening = undefined;
    throw error;
  });
  return opening;
}

/** Resolves only after the browser has written everything. */
async function write(stores: string[], change: (store: (name: string) => IDBObjectStore) => void) {
  const database = await open();
  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(stores, 'readwrite');
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
    change((name) => transaction.objectStore(name));
  });
}

function read<Value>(store: string, find: (store: IDBObjectStore) => IDBRequest<Value>) {
  return open().then(
    (database) =>
      new Promise<Value>((resolve, reject) => {
        const request = find(database.transaction(store).objectStore(store));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }),
  );
}

export const failureOf = (error: unknown): Failure =>
  error instanceof DOMException && error.name === 'QuotaExceededError' ? 'full' : 'unavailable';

export async function loadBook() {
  const [desk, pages] = await Promise.all([
    read<Desk | undefined>('desk', (store) => store.get('desk')),
    read<Page[]>('pages', (store) => store.getAll()),
  ]);
  return { desk, pages };
}

export const saveBook = (desk: Desk, pages: readonly Page[]) =>
  write(['desk', 'pages'], (store) => {
    store('desk').put(desk, 'desk');
    for (const page of pages) store('pages').put(page, page.id);
  });

type StoredPhoto = { type: string; bytes: ArrayBuffer };

/** Stores plain bytes because Safari can't keep a Blob in private windows. */
export async function savePhoto(key: string, photo: Blob) {
  const stored: StoredPhoto = { type: photo.type, bytes: await photo.arrayBuffer() };
  return write(['photos'], (store) => store('photos').put(stored, key));
}

export const loadPhoto = (key: string) =>
  read<StoredPhoto | undefined>('photos', (store) => store.get(key)).then(
    (stored) => stored && new Blob([stored.bytes], { type: stored.type }),
  );

/** Frees the room of deleted pages once they can no longer be brought back. */
export const removePages = (pages: readonly Page[], photos: readonly string[]) =>
  write(['pages', 'photos'], (store) => {
    for (const { id } of pages) store('pages').delete(id);
    for (const key of photos) store('photos').delete(key);
  });

let resets = 0;

/** Changes when the example starts over, so late changes of the old book are dropped. */
export const resetCount = () => resets;

export function resetSketchbook() {
  resets++;
  try {
    indexedDB.deleteDatabase(databaseName);
  } catch {
    // Without storage there is nothing to remove.
  }
}
