import { useState } from 'react';
import { Button } from '@slop2gether/react';

const styles = `
.bridge-film [data-part] {
  animation: 8s linear infinite paused;
  transform-box: view-box;
}
.bridge-film [data-part='deck'] {
  animation-name: bridge-turn;
  transform-origin: 160px 100px;
}
.bridge-film [data-part='boat'] {
  animation-name: bridge-pass;
}
.bridge-film[data-playing] [data-part] {
  animation-play-state: running;
}
@keyframes bridge-turn {
  0%, 8% { transform: rotate(0); }
  30%, 72% { transform: rotate(90deg); }
  94%, 100% { transform: rotate(0); }
}
@keyframes bridge-pass {
  0%, 26% { transform: translateX(0); }
  76%, 100% { transform: translateX(400px); }
}`;

/** Local animation in place of an embedded film, so the example contacts nobody. */
export function BridgeFilm() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="bridge-film" data-playing={playing || undefined} style={{ display: 'grid' }}>
      <style>{styles}</style>
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Seen from above, the bridge turns on its pier and a barge passes through."
        style={{ gridArea: '1 / 1', inlineSize: '100%', blockSize: '100%' }}
      >
        <path fill="#c5cba6" d="M-200-100h720v400h-720z" />
        <path fill="#6fa3ad" d="M-200 48h720v104h-720z" />
        <path fill="#77716a" d="M146-100h28V48h-28zM146 152h28v148h-28z" />
        <circle cx="160" cy="100" r="17" fill="#d8d2c4" />
        <g data-part="boat">
          <path fill="#7d2f2a" d="M-70 62h52l14 8-14 8h-52z" />
          <path fill="#f1e6cf" d="M-64 66h18v8h-18z" />
        </g>
        <path data-part="deck" fill="#3b3f42" d="M148 48h24v104h-24z" />
      </svg>
      <Button
        onClick={() => setPlaying(!playing)}
        style={{ gridArea: '1 / 1', placeSelf: 'end start', margin: 'var(--s2g-space-3)' }}
      >
        {playing ? 'Pause' : 'Play'}
      </Button>
    </div>
  );
}
