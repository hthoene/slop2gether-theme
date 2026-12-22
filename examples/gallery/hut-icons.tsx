export function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

export const paths = {
  archive: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  inbox: 'M3 13h5l2 3h4l2-3h5M3 13l3-8h12l3 8v6H3z',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  unread: 'M3 6h11M3 6v13h18v-8M3 7l9 6 4-2.5M19 3a2.5 2.5 0 1 0 .01 0z',
  read: 'M3 9l9-6 9 6v11H3zM3 9l9 6 9-6',
  reply: 'M9 5l-6 6 6 6M3 11h11a7 7 0 0 1 7 7v1',
  replyAll: 'M7 5l-6 6 6 6M12 5l-6 6 6 6M6 11h9a7 7 0 0 1 7 7v1',
  forward: 'M15 5l6 6-6 6M21 11H10a7 7 0 0 0-7 7v1',
  write: 'M12 5H4v15h15v-8M10 14l1-4 8-8 3 3-8 8z',
  clip: 'M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7',
  close: 'M6 6l12 12M18 6 6 18',
  keys: 'M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10',
  save: 'M12 3v12M7 11l5 5 5-5M4 20h16',
  folder: 'M3 5h6l2 3h10v11H3z',
};
