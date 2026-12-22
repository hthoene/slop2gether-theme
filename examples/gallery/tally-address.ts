export const root = '#tally';

/** Keeps every address in the hash, so the example runs as static files. */
export function address(path = '') {
  return root + (path && `/${path}`);
}
