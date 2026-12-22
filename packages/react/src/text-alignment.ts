// Length of the longest common subsequence for every prefix of the second draft.
function scores(a: string[], b: string[]) {
  const lengths = new Uint32Array(b.length + 1);
  for (const line of a) {
    let diagonal = 0;
    for (let j = 0; j < b.length; j++) {
      const above = lengths[j + 1];
      lengths[j + 1] = line === b[j] ? diagonal + 1 : Math.max(above, lengths[j]);
      diagonal = above;
    }
  }
  return lengths;
}

// Split at a shared boundary so alignment needs no full matrix of line pairs.
export function sharedLines(a: string[], b: string[]): string[] {
  if (!a.length || !b.length) return [];
  if (a.length === 1) return b.includes(a[0]) ? a : [];
  const middle = Math.floor(a.length / 2);
  const left = a.slice(0, middle);
  const right = a.slice(middle);
  const start = scores(left, b);
  const end = scores(right.slice().reverse(), b.slice().reverse());
  let split = 0;
  for (let j = 1; j <= b.length; j++) {
    if (start[j] + end[b.length - j] > start[split] + end[b.length - split]) split = j;
  }
  return sharedLines(left, b.slice(0, split)).concat(sharedLines(right, b.slice(split)));
}

type Line = { text: string; number: number };
export type Row = {
  before?: Line;
  after?: Line;
  kind?: 'removed' | 'added' | 'changed';
  change?: number;
};

function lines(text: string) {
  return text ? text.split(/\r\n?|\n/).map((text, index) => ({ text, number: index + 1 })) : [];
}

export function compare(before: string, after: string) {
  const a = lines(before);
  const b = lines(after);
  const rows: Row[] = [];
  let i = 0;
  let j = 0;
  let total = 0;
  const shared =
    before === after
      ? a.map((line) => line.text)
      : sharedLines(
          a.map((line) => line.text),
          b.map((line) => line.text),
        );
  for (const match of [...shared, undefined]) {
    while (a[i]?.text !== match || b[j]?.text !== match) {
      const old = a[i]?.text !== match ? a[i++] : undefined;
      const next = b[j]?.text !== match ? b[j++] : undefined;
      const kind = !old ? 'added' : !next ? 'removed' : 'changed';
      rows.push({ before: old, after: next, kind, change: ++total });
    }
    if (match !== undefined) rows.push({ before: a[i++], after: b[j++] });
  }
  return { rows, total };
}
