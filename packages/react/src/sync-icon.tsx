const paths = {
  local: 'M6 2.5h8v15H6zM9 15h2',
  sending: 'M10 15V3.5M5.5 8 10 3.5 14.5 8M5 17.5h10',
  synced: 'M3.5 10.5l4.5 4.5 8.5-10',
  failed: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM10 5.8v5M10 13.8v.2',
  conflict: 'M10 17.5V12L4 6M4 10V6h4M10 12l6-6M12 6h4v4',
  offline:
    'M3 3l14 14M10 16v.1M7 13a4.3 4.3 0 0 1 5-.8M4 9.8a8.6 8.6 0 0 1 3.4-2M10.5 7a8.6 8.6 0 0 1 5.5 2.8',
};

export function SyncIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
