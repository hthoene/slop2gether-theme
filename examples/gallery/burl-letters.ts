/**
 * Single-line letters for the notes in the sample drawings. Each pair is x and y on a grid with the
 * tall letters from 0, small ones from 4 and the line at a (10). An exclamation mark is a corner.
 */
const letters: Record<string, string> = {
  a: '64 34 05 07 09 2a 4a 67 64!,64 6a 7a',
  b: '10 1a,16 34 54 67 59 3a 19',
  c: '55 34 15 07 19 3a 59',
  d: '64 34 05 07 09 2a 4a 67,60 6a',
  e: '07 57 55 34 15 07 19 3a 59',
  f: '51 30 21 24 2a,04 44',
  g: '64 34 05 07 09 2a 4a 67,64 6b 5d 3e 0d',
  h: '10 1a,16 34 54 55 5a',
  i: '14 1a,11 12',
  j: '24 2c 1e 0d,21 22',
  k: '10 1a,54 17! 5a',
  l: '10 19 2a',
  m: '14 1a,16 24 44 45 4a,46 54 74 85 8a',
  n: '14 1a,16 34 54 55 5a',
  o: '34 15 07 19 3a 59 67 55 34',
  p: '14 1e,16 34 54 67 59 3a 19',
  q: '64 34 05 07 09 2a 4a 67,64 6e',
  r: '14 1a,16 24 44',
  s: '55 34 15 16 37 58 49 2a 09',
  t: '21 29 3a 4a,04 44',
  u: '14 18 2a 4a 57,54 5a',
  v: '04 2a! 54',
  w: '04 2a! 45! 6a! 84',
  x: '04 5a,54 0a',
  y: '04 29,54 2c 0e',
  z: '04 54! 0a! 5a',
  '0': '30 11 05 19 3a 59 65 51 30',
  '1': '12 30! 3a',
  '2': '02 10 40 52 45 0a! 5a',
  '3': '01 20 50 53 25! 56 58 3a 09',
  '4': '40 07! 67,43 4a',
  '5': '50 10! 14! 34 56 58 3a 09',
  '6': '50 22 06 19 3a 59 57 35 06',
  '7': '00 60! 2a',
  '8': '30 11 23 45 58 3a 19 27 44 52 30',
  '9': '55 35 13 20 40 52 55 3a',
  '.': '1a 2a',
  ',': '1a 0c',
  '-': '17 47',
  '?': '11 20 40 52 35 37,3a 4a',
  '/': '50 0a',
  "'": '10 12',
  '+': '34 3a,07 67',
  ':': '15 25,1a 2a',
};

export type Letter = { width: number; lines: [number, number][][] };

export function letterOf(character: string): Letter {
  const code = letters[character];
  if (!code) return { width: 4, lines: [] };
  const lines = code.split(',').map((line) =>
    line.split(' ').flatMap((pair): [number, number][] => {
      const point: [number, number] = [parseInt(pair[0], 16), parseInt(pair[1], 16)];
      // A repeated point pulls the curve into the corner.
      return pair.endsWith('!') ? [point, point] : [point];
    }),
  );
  return { width: Math.max(...lines.flat().map(([x]) => x)) + 2, lines };
}
