export const paths = {
  script: 'M6 3h8l4 4v14H6z M14 3v4h4 M10.5 12 8.5 14l2 2 M13.5 12l2 2-2 2',
  data: 'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h4',
  text: 'M4 5h16v14H4z M7 15V9l2.5 3L12 9v6 M16 9v6 M14 13l2 2 2-2',
  folder: 'M3 6h6l2 2h10v11H3z',
  add: 'M12 5v14 M5 12h14',
  run: 'M7 4.5v15l12-7.5z',
  stop: 'M6 6h12v12H6z',
  picture: 'M12 4v11 M7.5 10.5 12 15l4.5-4.5 M4 19h16',
  full: 'M4 9V4h5 M20 15v5h-5 M4 4l6 6 M20 20l-6-6',
  commands: 'M4 6h16 M4 12h10 M4 18h7 M17 15l3 3-3 3',
};

export function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
}

export function iconFor(path: string) {
  return path.endsWith('.js') ? paths.script : path.endsWith('.md') ? paths.text : paths.data;
}
