import { useEffect, useState } from 'react';
import { DrawingImage } from '@slop2gether/react';
import { tints, type Page, type PagePhoto, type Paper } from './burl-book';
import { loadPhoto } from './burl-storage';

const gap = 40;

/** Lines and dots as SVG path data in page units, for the screen as well as for exports. */
export function rulingPath({ ruling }: Paper, width: number, height: number) {
  const steps = (length: number) =>
    Array.from({ length: Math.ceil(length / gap) - 1 }, (_, i) => (i + 1) * gap);
  if (ruling === 'lines') {
    return steps(height)
      .slice(1)
      .map((y) => `M0 ${y}H${width}`)
      .join('');
  }
  if (ruling === 'squares') {
    const across = steps(height).map((y) => `M0 ${y}H${width}`);
    return [...across, ...steps(width).map((x) => `M${x} 0V${height}`)].join('');
  }
  if (ruling !== 'dots') return '';
  return steps(height)
    .flatMap((y) => steps(width).map((x) => `M${x} ${y}h.01`))
    .join('');
}

export const rulingInk = { color: '#4a6a80', opacity: 0.3 };
export const rulingWidth = ({ ruling }: Paper) => (ruling === 'dots' ? 4 : 1.4);

const addresses = new Map<string, string>();

/** The address of a photo that comes with the example or lies in the browser's storage. */
export function usePhoto(photo?: PagePhoto) {
  const { source, own } = photo ?? {};
  const [loaded, setLoaded] = useState<{ source: string; address?: string }>();
  useEffect(() => {
    if (!source || !own || addresses.has(source)) return;
    let left = false;
    loadPhoto(source).then(
      (blob) => {
        if (blob && !addresses.has(source)) addresses.set(source, URL.createObjectURL(blob));
        if (!left) setLoaded({ source, address: addresses.get(source) });
      },
      () => !left && setLoaded({ source }),
    );
    return () => {
      left = true;
    };
  }, [source, own]);
  if (!source) return {};
  const address = own ? (addresses.get(source) ?? loaded?.address) : source;
  return { address, missing: own && !address && loaded?.source === source };
}

/** Shows a photo right away, even when the device has no room to keep it. */
export function rememberPhoto(key: string, photo: Blob) {
  addresses.set(key, URL.createObjectURL(photo));
}

/** Paper and photo below the strokes. */
export function Sheet({ page }: { page: Page }) {
  const { width, height } = page.drawing;
  const { address, missing } = usePhoto(page.photo);
  const path = rulingPath(page.paper, width, height);
  return (
    <div className="burl-sheet" style={{ backgroundColor: tints[page.paper.tint].color }}>
      {path && (
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          <path
            d={path}
            stroke={rulingInk.color}
            strokeOpacity={rulingInk.opacity}
            strokeWidth={rulingWidth(page.paper)}
            strokeLinecap="round"
          />
        </svg>
      )}
      {address && (
        <img
          src={address}
          alt=""
          draggable={false}
          style={{ opacity: page.photo!.opacity }}
          decoding="async"
        />
      )}
      {missing && <p>The photo of this page is no longer on this device.</p>}
    </div>
  );
}

/** A finished page at any size. */
export function PagePicture({ page }: { page: Page }) {
  const { width, height } = page.drawing;
  return (
    <span className="burl-picture" style={{ aspectRatio: `${width} / ${height}` }}>
      <Sheet page={page} />
      <DrawingImage drawing={page.drawing} />
    </span>
  );
}
