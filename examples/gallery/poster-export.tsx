import { useState, type RefObject } from 'react';
import { Button, ExportSize, Notice, Stack, exportPixels } from '@slop2gether/react';

// The gallery build supplies the address of MonaSans.woff2.
declare const posterFont: string;

function artwork(canvas: SVGSVGElement) {
  const svg = canvas.cloneNode(true) as SVGSVGElement;
  svg.querySelector('[data-selection]')?.remove();
  for (const key of ['role', 'tabindex', 'style', 'aria-label']) svg.removeAttribute(key);
  svg.querySelectorAll('[cursor]').forEach((node) => node.removeAttribute('cursor'));
  svg.setAttribute('font-family', 'Mona Sans, sans-serif');
  svg.setAttribute('font-variant-numeric', 'tabular-nums');
  return svg;
}

function serialize(svg: SVGSVGElement) {
  // Pasted control characters outside the XML character set would invalidate the whole file.
  const data = new XMLSerializer()
    .serializeToString(svg)
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '\uFFFD');
  return new Blob([data], { type: 'image/svg+xml' });
}

function download(filename: string, blob: Blob) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

async function embeddedFont() {
  const response = await fetch(posterFont);
  if (!response.ok) throw new Error('Font unavailable');
  const font = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(font);
  });
}

async function png(svg: SVGSVGElement, scale: number) {
  const { width, height } = exportPixels(
    svg.viewBox.baseVal.width,
    svg.viewBox.baseVal.height,
    scale,
  );
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  // An SVG loaded as an image cannot use the page's font faces or request files.
  const style = document.createElementNS(svg.namespaceURI, 'style');
  style.textContent = `@font-face{font-family:"Mona Sans";font-weight:200 900;src:url(${await embeddedFont()})}`;
  svg.prepend(style);

  const image = new Image();
  image.src = URL.createObjectURL(serialize(svg));
  try {
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d')!.drawImage(image, 0, 0);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG encoding failed')))),
    );
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

type PosterExportProps = {
  name: string;
  canvas: RefObject<SVGSVGElement | null>;
  dirty: boolean;
  save: () => void;
};

export function PosterExport({ name, canvas, dirty, save }: PosterExportProps) {
  const [scale, setScale] = useState(2);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function exportPng() {
    setFailed(false);
    setBusy(true);
    try {
      download(name + '.png', await png(artwork(canvas.current!), scale));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Stack gap="small" style={{ flex: '1 1 auto' }}>
      <Stack className="poster-exports" direction="row" justify="space-between">
        <Stack direction="row" gap="small">
          <Button aria-disabled={!dirty} onClick={save}>
            Save
          </Button>
          <Button onClick={() => download(name + '.svg', serialize(artwork(canvas.current!)))}>
            Export SVG
          </Button>
        </Stack>
        <Stack direction="row" gap="small">
          <ExportSize
            label="PNG size"
            width={480}
            height={640}
            scale={scale}
            onChange={setScale}
            aria-disabled={busy}
          />
          <Button variant="primary" aria-disabled={busy} aria-busy={busy} onClick={exportPng}>
            Export PNG
          </Button>
        </Stack>
      </Stack>
      {failed && (
        <Notice variant="error" role="alert" label="PNG export failed">
          Try a smaller size or export the SVG.
        </Notice>
      )}
    </Stack>
  );
}
