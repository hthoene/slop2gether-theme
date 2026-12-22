import type { ReactNode } from 'react';
import { scene, type Crop, type Place } from './bass-loan';

const line = '#43261a';
const wood = { front: '#c98d4e', back: '#a4632f', light: '#e7c792', board: '#2b2422' };
const brass = '#c9a75a';

// Right half of the body. Mirroring it keeps both sides equal.
const edge =
  'M0 214H12C20 238 66 246 79 292C86 322 79 340 67 351C67 356 71 360 77 361L76 367' +
  'C54 384 54 420 74 439C78 445 84 448 91 447L90 453C84 456 82 460 85 465' +
  'C104 480 111 508 104 532C94 562 50 572 0 572';
const purfling =
  'M14 226C24 246 62 252 73 294C79 320 73 336 61 349M66 372C48 390 48 420 67 441' +
  'M78 466C97 482 104 508 97 530C88 555 48 565 0 565';

function Halves({ children }: { children: ReactNode }) {
  return (
    <>
      <g>{children}</g>
      <g transform="scale(-1 1)">{children}</g>
    </>
  );
}

function Body({ fill }: { fill: string }) {
  return (
    <Halves>
      <path d={edge + 'H-1V214Z'} fill={fill} />
      <path d={edge} stroke={line} strokeWidth="3" />
      <path d={purfling} stroke={line} strokeWidth="1" opacity="0.7" />
    </Halves>
  );
}

function Machines({ back }: { back?: boolean }) {
  return [-1, 1].map((side) =>
    [56, 78].map((top) => {
      const y = side > 0 ? top + 6 : top;
      return (
        <g key={side + '-' + top} transform={`translate(0 ${y}) scale(${side} 1)`}>
          <path d="M8 0H21" stroke={brass} strokeWidth="3" />
          <path
            d="M20-2C24-8 33-8 34-3V3C33 8 24 8 20 2Z"
            fill={brass}
            stroke={line}
            strokeWidth="1"
          />
          {back && <circle cx="4" r="4.5" fill={brass} stroke={line} strokeWidth="1" />}
        </g>
      );
    }),
  );
}

function Front() {
  const strings = [-1.5, -0.5, 0.5, 1.5];
  return (
    <g transform="translate(160 0)">
      <path d="M0 572V606" stroke="#8b8b88" strokeWidth="4" />
      <path d="M-4 604H4V611H-4Z" fill={wood.board} />
      <Body fill={wood.front} />
      <Halves>
        <path
          d="M23 409C16 399 28 393 31 403C35 420 27 436 36 456C41 467 51 461 45 452"
          stroke={wood.board}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path d="M27 429L35 427" stroke={wood.board} strokeWidth="1.4" />
      </Halves>
      <path d="M46 470C49 482 50 494 48 508" stroke="#7b4520" strokeWidth="1.6" />
      <path d="M44 480H54M44 495H54" stroke="#e0ad6c" strokeWidth="2.4" />
      <Machines />
      <path d="M-10 46H10L8 100H-8Z" fill={wood.front} stroke={line} strokeWidth="2" />
      <path d="M-5 52H5L4 94H-4Z" fill={wood.board} />
      <path
        d="M-11 46C-17 40-17 26-8 23C-4 21 4 21 8 23C17 26 17 40 11 46Z"
        fill={wood.front}
        stroke={line}
        strokeWidth="2"
      />
      <path
        d="M-8 38C-13 36-12 28-7 29M8 38C13 36 12 28 7 29M0 24V44"
        stroke={line}
        strokeWidth="1.4"
      />
      <path d="M-9 98H9L16 374Q0 380-16 374Z" fill={wood.board} stroke={line} strokeWidth="1" />
      <path d="M-9 96H9V101H-9Z" fill={wood.light} />
      <path
        d="M-24 440L-21 430L-15 412Q0 404 15 412L21 430L24 440H13Q0 422-13 440Z"
        fill={wood.light}
        stroke={line}
        strokeWidth="1.4"
      />
      <path d="M-20 431H-13M13 431H20" stroke={brass} strokeWidth="3" />
      <path d="M-5 546L-3 572M5 546L3 572" stroke={wood.board} strokeWidth="1.6" />
      <path d="M-13 470Q0 464 13 470L7 548H-7Z" fill={wood.board} stroke={line} />
      {strings.map((at) => (
        <path
          key={at}
          d={`M${at * 4} 92L${at * 7.5} 409L${at * 6} 474`}
          stroke="#e9e6df"
          strokeWidth={1.5 - at * 0.25}
        />
      ))}
      <path d="M-7 572H7V578H-7Z" fill={wood.board} />
    </g>
  );
}

function Back() {
  return (
    <g transform="translate(440 0)">
      <path d="M0 572V606" stroke="#8b8b88" strokeWidth="4" />
      <path d="M-4 604H4V611H-4Z" fill={wood.board} />
      <Body fill={wood.back} />
      <path
        d="M28 268C44 258 64 276 68 298C71 318 60 330 48 326C34 322 20 286 28 268Z"
        fill="#c48850"
      />
      <path d="M0 226V570" stroke={line} strokeWidth="1.2" />
      <path d="M-72 282Q0 292 72 282" stroke={line} strokeWidth="1" opacity="0.6" />
      <path d="M-104 522L-94 529L-101 540Z" fill="#dcae76" stroke={line} strokeWidth="1" />
      <Machines back />
      <path
        d="M-10 46H10L8 100L10 200C13 214 11 228 0 229C-11 228-13 214-10 200L-8 100Z"
        fill={wood.back}
        stroke={line}
        strokeWidth="2"
      />
      <path
        d="M-10 47C-15 38-14 27-8 23C-4 21 4 21 8 23C14 27 15 38 10 47Z"
        fill={wood.back}
        stroke={line}
        strokeWidth="2"
      />
      <path d="M-4 24C-3 50-3 72-4 96M4 24C3 50 3 72 4 96" stroke={line} strokeWidth="1.2" />
      {[56, 78].map((y) => (
        <g key={y} fill={brass} stroke={line} strokeWidth="1">
          <circle cx="-4" cy={y} r="4.5" />
          <circle cx="4" cy={y + 6} r="4.5" />
        </g>
      ))}
      <path d="M-7 572H7V578H-7Z" fill={wood.board} />
    </g>
  );
}

function Bow() {
  return (
    <g transform="translate(186 656)">
      <path d="M18 10H212" stroke="#f3efe4" strokeWidth="4" />
      <path d="M4-6C70-1 150-1 208-8" stroke="#6d3520" strokeWidth="5" strokeLinecap="round" />
      <path d="M204-11L220-10L213 13L208 13Z" fill="#6d3520" />
      <path d="M14-5H50V12Q34 16 14 12Z" fill={wood.board} />
      <circle cx="30" cy="4" r="3.4" fill="#e9e6df" />
      <path d="M-6-9H4V-3H-6Z" fill="#b9b9b4" />
    </g>
  );
}

export function BassDrawing({ crop, label }: { crop?: Crop; label: string }) {
  const { x, y, width, height } = crop ?? { x: 0, y: 0, ...scene };
  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      width={width}
      height={height}
      role="img"
      aria-label={label}
      fill="none"
    >
      <rect width={scene.width} height={scene.height} fill="#ddd6c6" />
      <Front />
      <Back />
      <Bow />
    </svg>
  );
}

export type NumberedMark = Place & { number: number; fresh?: boolean };

export function MarkedBass({ marks }: { marks: readonly NumberedMark[] }) {
  return (
    <div className="bass-figure">
      <BassDrawing label="Front, back and bow of Bass No. 7 with numbered marks" />
      {marks.map(({ number, x, y, fresh }) => (
        <span
          key={number}
          aria-hidden="true"
          className={fresh ? 'bass-mark bass-mark-new' : 'bass-mark'}
          style={{ left: (x / scene.width) * 100 + '%', top: (y / scene.height) * 100 + '%' }}
        >
          {number}
        </span>
      ))}
    </div>
  );
}
