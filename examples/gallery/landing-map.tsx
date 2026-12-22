const roads = [
  'M-800 90H0c90 0 130 20 170 60s90 60 160 60',
  'M170 150c-20 60-60 90-170 100h-800',
  'M572 215h110l708-300',
  'M682 215l126 780',
];

/** Local drawing in place of an embedded map, so the example contacts nobody. */
export function LandingMap() {
  return (
    <svg
      viewBox="110 40 580 300"
      role="img"
      aria-label={
        'Net Lane leads from Saltholm church to the west landing. ' +
        'The ferry crosses to the steps by the crane at Wick Quay.'
      }
      fill="none"
      fontSize="26"
      fontWeight="600"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ background: '#e6e3cf' }}
    >
      <path
        fill="#a9cfd6"
        d={
          'M330-800V0c-30 90 40 150 10 230s-60 100-40 170v800h230V400' +
          'c-20-80 40-120 40-190S500 90 530 0v-800z'
        }
      />
      <path fill="#c9d5ac" d="M-800 290H0c60-30 130-10 170 30s20 60 30 80v800H-800z" />
      <path fill="#c9d5ac" d="M640-800V0c20 80 90 120 160 110h800v-910z" />
      <g stroke="#fff" strokeWidth="16">
        {roads.map((road) => (
          <path key={road} d={road} />
        ))}
      </g>
      <path stroke="#23505c" strokeWidth="4" strokeDasharray="2 12" d="M346 210h208" />
      <g fill="#23505c">
        <circle cx="338" cy="210" r="11" />
        <circle cx="564" cy="215" r="11" />
        <path d="M150 128v-34l14-18 14 18v34z" />
      </g>
      <path stroke="#23505c" strokeWidth="5" d="M604 190v-62h44m-44 22 22-22m22 0v22" />
      <g fill="#1d2f33" textAnchor="middle">
        <text x="168" y="66">
          Church
        </text>
        <text x="250" y="254">
          Net Lane
        </text>
        <text x="450" y="192">
          12 min
        </text>
        <text x="626" y="114">
          Crane
        </text>
        <text x="620" y="258">
          Steps
        </text>
      </g>
    </svg>
  );
}
