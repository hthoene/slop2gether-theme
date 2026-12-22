import { useEffect, useState } from 'react';

/** An attachment holds a finished file or a drawing that becomes a PNG when it is first shown. */
export type Attachment = { id: string; name: string; file?: File; drawing?: string };

const attached = (name: string, type: string, lines: string[]): Attachment => ({
  id: name,
  name,
  file: new File([lines.join('\n') + '\n'], name, { type }),
});

const drawn = (name: string, content: string): Attachment => ({
  id: name,
  name,
  drawing:
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 600 400" ' +
    'font-family="sans-serif" font-size="15" fill="none" stroke-linecap="round" ' +
    `stroke-linejoin="round"><path fill="#f4f1e8" d="M0 0h600v400H0z"/>${content}</svg>`,
});

const rendered = new Map<string, Promise<File>>();

async function render({ name, drawing }: Attachment) {
  const image = new Image();
  image.src = 'data:image/svg+xml,' + encodeURIComponent(drawing!);
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  canvas.getContext('2d')!.drawImage(image, 0, 0, 1200, 800);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  return new File([blob!], name, { type: 'image/png' });
}

export function useFile(attachment: Attachment) {
  const [file, setFile] = useState(attachment.file);
  useEffect(() => {
    if (attachment.file) return;
    let current = true;
    if (!rendered.has(attachment.name)) rendered.set(attachment.name, render(attachment));
    rendered.get(attachment.name)!.then(
      (next) => current && setFile(next),
      () => {},
    );
    return () => {
      current = false;
    };
  }, [attachment]);
  return file;
}

export function save(file: File) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export const loadList = attached('load-list.csv', 'text/csv', [
  'rotation,load,kg',
  '1,"Gas, 6 full bottles",138',
  '1,Flour and dry food,210',
  '1,Drinks,240',
  '1,"Blankets, 62",94',
  '2,Stove door and glass,28',
  '2,"Larch shingles, 2 bundles",54',
  '2,"Batteries, 4",244',
  '2,Fresh food,180',
  '2,"Cheese, 12 wheels",60',
  '2,Tools,45',
]);

export const rotationPlan = attached('rotation-plan.csv', 'text/csv', [
  'rotation,lift-off,load kg,limit kg,return load',
  '1,06:50,682,750,4 empty gas bottles',
  '2,07:25,611,750,2 old batteries',
]);

export const batteryLog = attached('batteries-week-22.csv', 'text/csv', [
  'day,lowest volt,highest volt,sun hours',
  'Mon,24.6,28.2,7.1',
  'Tue,24.4,28.1,6.8',
  'Wed,23.1,26.0,1.9',
  'Thu,22.7,25.2,1.2',
  'Fri,24.0,28.0,6.4',
]);

export const waterReport = attached('spring-water.txt', 'text/plain', [
  'Kessel Hut, spring above the north wall',
  'Sample taken 26 May, 07:15, 4.8 °C',
  '',
  'E. coli          0 per 100 ml   (limit 0)',
  'Enterococci      0 per 100 ml   (limit 0)',
  'Turbidity        0.3 NTU        (limit 1.0)',
  '',
  'Fit to drink without boiling. Next sample due by 31 August.',
]);

export const detour = drawn(
  'detour-saddle.png',
  `<g stroke="#b9b09b" stroke-width="1.5">
    <path d="M-10 330C90 270 160 300 250 250S430 150 610 170"/>
    <path d="M-10 280C80 220 170 250 260 200S440 100 610 120"/>
    <path d="M-10 230C70 170 180 200 270 150S450 50 610 70"/>
    <path d="M-10 380C100 320 160 350 250 300S430 200 610 220"/>
  </g>
  <path d="M225 150q60-40 120 5t-10 95q-70 30-105-15t-5-85z" fill="#fff" stroke="#8ba3b5"
    stroke-width="2"/>
  <path d="M60 350C130 300 190 250 270 205S400 130 470 90" stroke="#777" stroke-width="3"
    stroke-dasharray="2 9"/>
  <path d="M60 350C150 350 260 345 350 300S450 170 470 90" stroke="#b3261e" stroke-width="4"/>
  <path d="M262 190l26 26m0-26-26 26" stroke="#b3261e" stroke-width="4"/>
  <g fill="#2c2a26"><circle cx="60" cy="350" r="6"/><circle cx="470" cy="90" r="6"/>
    <text x="28" y="378">Goat bridge</text><text x="484" y="88">Saddle, 2,310 m</text>
    <text x="236" y="146">Snow, 2 m deep</text><text x="362" y="318">Detour, 25 min longer</text>
  </g>`,
);

const shingle = (index: number) => {
  const row = Math.floor(index / 14);
  const x = 60 + (index % 14) * 34 + (row % 2) * 6;
  const missing = (row === 2 && index % 14 > 7 && index % 14 < 12) || (row === 3 && index % 14 > 8);
  return (
    `<path d="M${x} ${90 + row * 42}h32v52h-32z" fill="${missing ? '#f4f1e8' : '#c9b48f'}" ` +
    `stroke="${missing ? '#b3261e' : '#7d6a48'}" ${missing ? 'stroke-dasharray="5 5"' : ''}/>`
  );
};

export const roof = drawn(
  'north-roof.png',
  Array.from({ length: 70 }, (_, index) => shingle(index)).join('') +
    `<path d="M40 90h520" stroke="#2c2a26" stroke-width="6"/><g fill="#2c2a26">
    <text x="60" y="68">Ridge, north side</text>
    <text x="60" y="352">Red outlines: 9 shingles wide open, 2 bundles with the overlap</text></g>`,
);

export const stoveDoor = drawn(
  'stove-door.png',
  `<g stroke="#2c2a26" stroke-width="3"><path d="M150 70h260v250H150z" fill="#dcd6c6"/>
    <path d="M185 105h190v150H185z" fill="#fff"/><circle cx="392" cy="196" r="7"/>
    <path d="M150 110h-14v26h14M150 250h-14v26h14"/></g>
  <g stroke="#b3261e" stroke-width="2"><path d="M185 285h190M185 278v14M375 278v14"/>
    <path d="M440 105v150M433 105h14M433 255h14"/></g>
  <g fill="#b3261e" font-size="18"><text x="236" y="308">312 mm</text>
    <text x="455" y="186">224 mm</text></g>
  <text x="150" y="352" fill="#2c2a26">Glass, 4 mm, measured without the seal</text>`,
);
