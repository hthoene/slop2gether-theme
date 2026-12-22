import { useState } from 'react';
import { CornerPicker, type PageCorners } from '@slop2gether/react';
import type { Example } from './gallery';

function PrintCorners() {
  const [value, setValue] = useState<PageCorners>([
    { x: 11, y: 17 },
    { x: 85, y: 10 },
    { x: 91, y: 82 },
    { x: 15, y: 90 },
  ]);
  return (
    <CornerPicker label="Print corners" value={value} onChange={setValue}>
      <svg viewBox="0 0 300 200" role="img" aria-label="A sunset print on the workbench">
        <path fill="#8a6547" d="M0 0h300v200H0z" />
        <g transform="matrix(.74 -.047 .06 .73 33 34)">
          <path fill="#fff3d4" d="M0 0h300v200H0z" />
          <path fill="#efb16e" d="M15 15h270v170H15z" />
          <circle fill="#dc452c" cx="187" cy="96" r="59" />
          <path fill="#26465a" d="M15 102l66-43 110 75 94-55v106H15Z" />
          <path fill="#10263a" d="M15 165l90-55 114 44 66-15v46H15Z" />
        </g>
      </svg>
    </CornerPicker>
  );
}

export default {
  group: 'Actions',
  render: PrintCorners,
  icon: 'M8 3H3v5 M16 3h5v5 M21 16v5h-5 M8 21H3v-5 M7 8l9-2 2 10-11 1z',
} satisfies Example;
