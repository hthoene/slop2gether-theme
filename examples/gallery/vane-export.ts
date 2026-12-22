import { formatPath, type ShapePaint } from '@slop2gether/react';
import { metals, sheet } from './vane-art';
import { entries, type Drawing } from './vane-document';

export const metalColor = (id: ShapePaint['fill']) =>
  metals.find((metal) => metal.id === id)?.color ?? 'none';

const escape = (text: string) =>
  text.replace(/[<>&"]/g, (sign) => `&#${sign.charCodeAt(0)};`).replace(/\p{Cc}/gu, ' ');

/** Writes the visible parts at true size. One unit is one millimetre. */
export function toSvg(drawing: Drawing) {
  const parts = entries(drawing)
    .filter(({ hidden }) => !hidden)
    .reverse()
    .map(({ name, part }) => {
      const stroke = part.stroke
        ? ` stroke="${metalColor(part.stroke)}" stroke-width="${part.strokeWidth}"` +
          ' stroke-linejoin="round" stroke-linecap="round"'
        : '';
      return (
        `  <path fill="${metalColor(part.fill)}" fill-rule="evenodd"${stroke} ` +
        `d="${formatPath(part.path, 3)}"><title>${escape(name)}</title></path>`
      );
    });
  const { width, height } = sheet;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" ` +
      `viewBox="0 0 ${width} ${height}">`,
    '  <title>Cockerel weathervane</title>',
    ...parts,
    '</svg>',
    '',
  ].join('\n');
}

export function download(drawing: Drawing) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([toSvg(drawing)], { type: 'image/svg+xml' }));
  link.download = 'cockerel-weathervane.svg';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
