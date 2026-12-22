import { Figure } from '@slop2gether/react';

function Scene({ closed }: { closed: boolean }) {
  return (
    <svg
      viewBox="0 0 340 152"
      role="img"
      aria-label={
        closed
          ? 'A train to Corran stands at platform 1. The road ahead of it is closed and cars wait.'
          : 'A train to Wickstow stands at platform 2, past the road. The road is open.'
      }
    >
      <rect className="crossing-road" x="236" width="44" height="152" />
      <path className="crossing-centre" d="M258 0V46M258 106V152" />
      <path className="crossing-rail" d="M0 58H340M0 66H340M0 86H340M0 94H340" />
      <rect className="crossing-stop" x="14" y="24" width="184" height="24" />
      <rect className="crossing-stop" x="14" y="104" width="184" height="24" />
      <text x="24" y="40">
        Platform 1
      </text>
      <text x="24" y="120">
        Platform 2
      </text>
      <text x="288" y="16">
        Sallow
      </text>
      <text x="288" y="30">
        Lane
      </text>
      <rect className="crossing-train" x="62" y={closed ? 52 : 80} width="130" height="20" rx="4" />
      <text className="crossing-name" x="127" y={closed ? 66 : 94}>
        {closed ? 'to Corran →' : '← to Wickstow'}
      </text>
      {closed ? (
        <>
          <path className="crossing-barrier" d="M232 44H284M232 108H284" />
          <path
            className="crossing-car"
            d="M263 20h12v20h-12zM263 -4h12v20h-12zM241 112h12v20h-12z"
          />
          <path className="crossing-car" d="M241 136h12v20h-12z" />
        </>
      ) : (
        <>
          <path className="crossing-barrier" d="M232 44V24M284 108V128" />
          <path className="crossing-car" d="M241 62h12v20h-12zM263 112h12v20h-12z" />
        </>
      )}
    </svg>
  );
}

export function PlatformDrawing() {
  return (
    <Figure
      heading="Figure 3. Where a stopping train stands, seen from above"
      caption="Not to scale. Both platforms lie west of the road."
    >
      <div className="crossing-scenes">
        <div>
          <p>Train to Corran: the road is closed throughout the stop</p>
          <Scene closed />
        </div>
        <div>
          <p>Train to Wickstow: the road reopens before the stop</p>
          <Scene closed={false} />
        </div>
      </div>
    </Figure>
  );
}
