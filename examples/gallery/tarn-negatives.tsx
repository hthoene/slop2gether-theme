import { useId, type ReactNode } from 'react';

export type Frame = '11' | '12';
export type DarkroomStep =
  | { kind: 'develop' }
  | { kind: 'crop'; ratio: number }
  | { kind: 'tone'; amount: number }
  | { kind: 'grain'; amount: number };
export type Recipe = { frame: Frame; steps: readonly DarkroomStep[] };

const frameSize = { width: 480, height: 320 };

export const frameTitles: Record<Frame, string> = {
  '11': 'Evening ferry at the landing stage',
  '12': 'Cable car above the winter hut',
};

function Ferry() {
  return (
    <>
      <path fill="#d9d9d9" d="M0 0h480v320H0Z" />
      <path fill="#c4c4c4" d="M0 0h480v62q-120 26-250 8T0 84Z" />
      <circle cx="352" cy="104" r="27" fill="#fbfbfb" />
      <path fill="#8d8d8d" d="M0 158 74 98l58 36 66-62 92 74 56-28 134 46v24H0Z" />
      <path fill="#686868" d="M0 172 60 146l96 22 92-14 116 18 116-22v28H0Z" />
      <path fill="#a9a9a9" d="M0 176h480v144H0Z" />
      <path fill="#dedede" d="M322 184h62l-12 8h-40Zm-14 18h86l-20 8h-50Zm22 18h50l-16 8h-24Z" />
      <path
        fill="#8b8b8b"
        d="M0 214h120l40 8H0Zm250 26h230v9H290ZM36 262h170l30 9H36Zm264 24h180v10H330Z"
      />
      <path fill="#5c5c5c" d="M136 218h176l-24 26H164Z" />
      <path fill="#1d1d1d" d="M120 188h208l-22 32H146Z" />
      <path fill="#f4f4f4" d="M148 164h134v24H148Zm20-20h78v20h-78Z" />
      <path fill="#2b2b2b" d="M196 116h22v28h-22Z" />
      <path fill="#e8e8e8" d="M196 122h22v8h-22Z" />
      <g fill="#383838">
        <path d="M158 171h14v10h-14Zm24 0h14v10h-14Zm24 0h14v10h-14Zm24 0h14v10h-14Zm24 0h14v10h-14Z" />
        <path d="M176 150h16v8h-16Zm24 0h16v8h-16Zm24 0h14v8h-14Z" />
      </g>
      <path fill="#c9c9c9" d="M204 112q-34-10-28-28 22-8 44-2 30-14 56 0-10 22-60 18Z" />
      <path fill="#262626" d="M0 252h126v11H0Zm18 11h9v57h-9Zm46 0h9v57h-9Zm44-30h9v87h-9Z" />
      <path fill="#131313" d="M76 218q7-10 13 0l4 34H72Zm1-8a6 6 0 1 1 11 0 6 6 0 0 1-11 0" />
    </>
  );
}

function CableCar() {
  return (
    <>
      <path fill="#b9b9b9" d="M0 0h480v320H0Z" />
      <path fill="#767676" d="M0 218 98 92l44 40 92-104 86 98 52-40 108 118v80H0Z" />
      <path
        fill="#f3f3f3"
        d="m234 28 86 98-34-10-20 22-26-34-24 26-14-20-24 8ZM98 92l44 40-24 2-18 18-18-20-20 6Zm274-6
          58 62-26-8-16 18-24-24-26 10Z"
      />
      <path fill="#e9e9e9" d="M0 236q90-46 190-16t290-26v126H0Z" />
      <path fill="#fcfcfc" d="M0 278q120-40 252-10t228-20v72H0Z" />
      <path fill="none" stroke="#202020" strokeWidth="3" d="M0 40 480 134" />
      <path fill="none" stroke="#202020" strokeWidth="4" d="M150 69v26" />
      <path fill="#1c1c1c" d="M116 95h68q7 0 7 8v34q0 8-8 8h-66q-8 0-8-8v-34q0-8 7-8" />
      <path fill="#dadada" d="M118 103h18v20h-18Zm23 0h18v20h-18Zm23 0h18v20h-18Z" />
      <path fill="#2f2f2f" d="M300 206h104v62H300Z" />
      <path fill="#fdfdfd" d="m284 210 68-46 70 46-6 9-64-41-62 41Z" />
      <path fill="#f7f7f7" d="M316 222h18v18h-18Zm54 0h18v18h-18Z" />
      <path fill="#111" d="M343 228h18v40h-18Z" />
      <g fill="#242424">
        <path d="m52 176 20 36H60l18 30H60v16H46v-16H26l18-30H32Z" />
        <path d="m98 206 15 27h-8l14 23h-15v14H92v-14H77l14-23h-8Z" />
        <path d="m446 168 20 38h-11l19 32h-22v18h-12v-18h-22l19-32h-11Z" />
      </g>
    </>
  );
}

function ToneFilter({ id, amount }: { id: string; amount: number }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feComponentTransfer>
        <feFuncR type="table" tableValues={`${amount * 0.14} ${0.5 + amount * 0.13} 1`} />
        <feFuncG type="table" tableValues={`${amount * 0.05} 0.5 ${1 - amount * 0.05}`} />
        <feFuncB type="table" tableValues={`0 ${0.5 - amount * 0.15} ${1 - amount * 0.24}`} />
      </feComponentTransfer>
    </filter>
  );
}

function GrainFilter({ id, amount }: { id: string; amount: number }) {
  const strength = amount * 1.2;
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.42" numOctaves="2" seed="7" />
      <feColorMatrix values="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1" result="noise" />
      <feComposite
        in="SourceGraphic"
        in2="noise"
        operator="arithmetic"
        k2="1"
        k3={strength}
        k4={strength * -0.5}
      />
      <feComposite in2="SourceGraphic" operator="in" />
    </filter>
  );
}

function InvertFilter({ id }: { id: string }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feComponentTransfer>
        <feFuncR type="table" tableValues="1 0" />
        <feFuncG type="table" tableValues="1 0" />
        <feFuncB type="table" tableValues="1 0" />
      </feComponentTransfer>
    </filter>
  );
}

function crop(art: ReactNode, size: typeof frameSize, ratio: number) {
  const width = Math.min(size.width, size.height * ratio);
  const height = width / ratio;
  const box = [(size.width - width) / 2, (size.height - height) / 2, width, height];
  return {
    size: { width, height },
    art: (
      <svg viewBox={box.join(' ')} width={width} height={height}>
        {art}
      </svg>
    ),
  };
}

/** Apply each step to the result of the previous one, starting with the scanned negative. */
function useDarkroom({ frame, steps }: Recipe) {
  const id = useId();
  let size = frameSize;
  let art: ReactNode = (
    <>
      <InvertFilter id={id} />
      <g filter={`url(#${id})`}>{frame === '11' ? <Ferry /> : <CableCar />}</g>
    </>
  );
  steps.forEach((step, index) => {
    if (step.kind === 'crop') {
      ({ size, art } = crop(art, size, step.ratio));
      return;
    }
    const key = id + index;
    art = (
      <>
        {step.kind === 'develop' && <InvertFilter id={key} />}
        {step.kind === 'tone' && <ToneFilter id={key} amount={step.amount / 100} />}
        {step.kind === 'grain' && <GrainFilter id={key} amount={step.amount / 100} />}
        <g filter={`url(#${key})`}>{art}</g>
      </>
    );
  });
  return { size, art };
}

export function Photograph({ recipe, label }: { recipe: Recipe; label: string }) {
  const { size, art } = useDarkroom(recipe);
  return (
    <svg viewBox={`0 0 ${size.width} ${size.height}`} role="img" aria-label={label}>
      {art}
    </svg>
  );
}

type PaperProps = { width: number; height: number };

function Exposure({ recipe, width, height }: PaperProps & { recipe: Recipe }) {
  const { size, art } = useDarkroom(recipe);
  const margin = height * 0.05;
  return (
    <svg
      x={margin}
      y={margin}
      width={width - margin * 2}
      height={height - margin * 2}
      viewBox={`0 0 ${size.width} ${size.height}`}
    >
      {art}
    </svg>
  );
}

export function Print({
  recipe,
  label,
  ...paper
}: PaperProps & { recipe?: Recipe; label: string }) {
  return (
    <svg viewBox={`0 0 ${paper.width} ${paper.height}`} role="img" aria-label={label}>
      <path fill="#f7f5ef" d={`M0 0h${paper.width}v${paper.height}H0Z`} />
      {recipe && <Exposure recipe={recipe} {...paper} />}
    </svg>
  );
}
