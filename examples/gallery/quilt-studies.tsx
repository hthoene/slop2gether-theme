import { useId, type ReactNode } from 'react';

const cotton = '#f6e5bc';
const poppy = '#ed482b';
const ink = '#111f2a';
const butter = '#ffc94c';

function Quilt({
  viewBox,
  label,
  children,
}: {
  viewBox: string;
  label: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <svg viewBox={viewBox} role="img" aria-label={label}>
      <defs>
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency=".58" numOctaves="3" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <pattern id={id + '-thread'} width="12" height="13" patternUnits="userSpaceOnUse">
          <path d="M0 0H12M0 6H12" stroke={ink} opacity=".2" />
          <path d="M0 1H12M0 7H12" stroke={cotton} strokeDasharray="3 2 4 3" opacity=".62" />
          <path d="M2 0V13M8 0V13" stroke={ink} strokeWidth=".55" opacity=".3" />
        </pattern>
      </defs>
      {children}
      <rect width="600" height="400" fill={`url(#${id}-thread)`} />
      <rect width="600" height="400" filter={`url(#${id})`} opacity=".35" />
    </svg>
  );
}

export function HalfMoon() {
  return (
    <Quilt viewBox="0 0 300 400" label="Two half moons in red and black meet on a striped ground.">
      <path fill={cotton} d="M0 0H300V400H0Z" />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} fill={ink} d={`M${30 * i} 0h14v200h-14ZM0 ${200 + i * 20}h300v9H0Z`} />
      ))}
      <path fill={poppy} d="M17 200a133 133 0 0 1 266 0Z" />
      <path fill={ink} d="M17 200a133 133 0 0 0 266 0Z" />
      <path fill={cotton} d="M17 200a66 66 0 0 0 132 0ZM149 200a67 67 0 0 1 134 0Z" />
      <path fill={poppy} d="M149 200a67 67 0 0 0 134 0Z" />
      <circle cx="83" cy="200" r="32" fill={ink} />
    </Quilt>
  );
}

const leaves = ['#15645a', '#a8b870', '#0d3d41', butter, '#477d67', '#163635'];

export function SeedLibrary() {
  return (
    <Quilt viewBox="0 0 300 400" label="Rows of curved green leaves with a scattering of gold.">
      <path fill={cotton} d="M0 0H300V400H0Z" />
      {Array.from({ length: 48 }, (_, i) => (
        <g key={i} transform={`translate(${(i % 6) * 50} ${Math.floor(i / 6) * 50})`}>
          <path
            fill={leaves[(i + Math.floor(i / 6) * 2 + Math.floor(i / 13)) % leaves.length]}
            d={i % 2 ? 'M0 50Q0 0 50 0Q50 50 0 50' : 'M0 0Q50 0 50 50Q0 50 0 0'}
          />
          <path stroke={ink} d="M0 0H50V50" fill="none" opacity=".3" />
        </g>
      ))}
    </Quilt>
  );
}

const denim = ['#152849', '#314c9b', '#164467', '#286ca2', '#1d3056', '#16254b', '#254980'];

function Windows() {
  return Array.from({ length: 60 }, (_, i) => {
    const x = (i % 10) * 60;
    const y = Math.floor(i / 10) * 67;
    return (
      <g key={i} transform={`translate(${x} ${y})`}>
        <rect width="60" height="67" fill={denim[(i * 3 + Math.floor(i / 8)) % denim.length]} />
        <path fill={ink} opacity=".4" d="M0 0H60V67H58V2H0Z" />
        <path
          fill={[butter, ink, '#738dad', cotton, ink][(i + Math.floor(i / 7)) % 5]}
          d={i % 3 ? 'M10 15H26V46H10ZM31 15H47V46H31Z' : 'M14 16H45V48H14Z'}
        />
      </g>
    );
  });
}

const route = 'M0 269H138Q180 269 180 227V181Q180 134 227 134H372Q420 134 420 182V288H600';

export function NightBus({ detail = false }: { detail?: boolean }) {
  return (
    <Quilt
      viewBox={detail ? '296 87 188 118' : '0 0 600 400'}
      label={
        detail
          ? 'Pale running stitches turn the corner of the red strip beside a yellow cross.'
          : 'A red bus route threads through a patchwork of blue houses and lit windows.'
      }
    >
      <Windows />
      <g fill="none">
        <path d={route} stroke={ink} strokeWidth="29" />
        <path d={route} stroke={poppy} strokeWidth="26" />
        <path d={route} stroke={cotton} strokeDasharray="4 3" strokeWidth="1.5" />
        <path d="M383 114L376 155M357 131L400 137" stroke={butter} strokeWidth="8" />
        <path d="M383 114L376 155M357 131L400 137" stroke={cotton} strokeDasharray="3 2" />
      </g>
    </Quilt>
  );
}
