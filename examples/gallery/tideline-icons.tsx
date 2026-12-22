const paths = {
  pick: 'M5 21V3h13l-3 5 3 5H5',
  reject: 'M5 5l14 14M19 5 5 19',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  undo: 'M9 5 3 11l6 6M3 11h11a7 7 0 0 1 7 7v1',
  redo: 'm15 5 6 6-6 6M21 11H10a7 7 0 0 0-7 7v1',
  open: 'M12 15V4m-4 4 4-4 4 4M4 14v6h16v-6',
  export: 'M12 4v11m-4-4 4 4 4-4M4 14v6h16v-6',
  crop: 'M6 2v16h16M2 6h16v16',
  split: 'M12 2v20M3 5h18v14H3z',
  apply: 'M3 3h12v12H3zM19 9h2v12H9v-2',
  reset: 'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 8',
  remove: 'M6 6l12 12M18 6 6 18',
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Stars({ count }: { count: number }) {
  return (
    <svg
      className="tideline-stars"
      aria-hidden="true"
      viewBox={`0 0 ${count * 24} 24`}
      style={{ inlineSize: `${count * 0.75}rem` }}
      fill="currentColor"
    >
      {Array.from({ length: count }, (_, index) => (
        <path
          key={index}
          transform={`translate(${index * 24} 0)`}
          d="M12 2 15 8.5 22 9.5 17 14.5 18.2 21.5 12 18.2 5.8 21.5 7 14.5 2 9.5 9 8.5Z"
        />
      ))}
    </svg>
  );
}
