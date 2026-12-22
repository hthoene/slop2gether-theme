const paths = {
  visible: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hidden: 'M3 3l18 18M6 7Q4 8 2 12Q8 21 16 18M10 5Q17 4 22 12L19 16',
  locked: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
  free: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0',
  folder: 'M2 5h8l2 3h10v12H2z',
  open: 'M6 9l6 6 6-6',
  closed: 'M9 6l6 6-6 6',
  up: 'M5 11l7-7 7 7M12 4v16',
  down: 'M5 13l7 7 7-7M12 20V4',
  multiple: 'M3 5h14v16H3zM7 2h14v15M6 13l3 3 5-6',
};

export function LayerIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      className="s2g-layer-icon"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      <path d={paths[name]} />
    </svg>
  );
}
