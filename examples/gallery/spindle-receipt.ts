import type { PageCorners } from '@slop2gether/react';
import { projectPage } from './perspective';

export const paper: PageCorners = [
  { x: 19, y: 6 },
  { x: 90, y: 15 },
  { x: 84, y: 95 },
  { x: 6, y: 83 },
];

function receipt() {
  const page = document.createElement('canvas');
  page.width = 900;
  page.height = 1200;
  const ink = page.getContext('2d')!;
  ink.scale(3, 3);
  ink.fillStyle = '#fff9e9';
  ink.fillRect(0, 0, 300, 400);
  ink.fillStyle = ink.strokeStyle = '#153f37';
  for (const x of [30, 52]) {
    ink.beginPath();
    ink.arc(x, 41, 12, 0, 2 * Math.PI);
    ink.lineWidth = 3;
    ink.stroke();
    ink.fillRect(x - 2, 39, 4, 4);
  }
  ink.font = 'bold 29px sans-serif';
  ink.fillText('Spindle', 78, 42);
  ink.font = 'bold 11px monospace';
  ink.fillText('C Y C L E   W O R K S', 80, 57);
  ink.fillRect(18, 74, 264, 3);
  ink.font = 'bold 15px monospace';
  ink.fillText('REPAIR  #0418', 18, 101);
  ink.font = '13px monospace';
  ink.fillText('16 NOV 2026', 195, 101);
  ink.fillText('Olive tourer / 8 speed', 18, 124);
  ink.fillRect(18, 140, 264, 1);
  const rows = [
    ['Rear wheel true', '24.00'],
    ['2 spokes', '4.00'],
    ['Rim tape', '6.50'],
    ['Gear adjustment', '12.00'],
  ];
  rows.forEach(([item, price], index) => {
    ink.fillText(item, 18, 165 + index * 24);
    ink.fillText(price.padStart(5), 242, 165 + index * 24);
  });
  ink.fillRect(18, 255, 264, 1);
  ink.font = 'bold 18px monospace';
  ink.fillText('TOTAL', 18, 285);
  ink.fillText('£46.50', 216, 285);
  ink.font = '12px monospace';
  ink.fillText('Bench 03', 18, 339);
  ink.fillText('Wheel checked', 18, 357);
  ink.translate(219, 343);
  ink.rotate(-0.15);
  ink.strokeStyle = ink.fillStyle = '#b33928';
  ink.strokeRect(-54, -21, 108, 42);
  ink.lineWidth = 1;
  ink.strokeRect(-50, -17, 100, 34);
  ink.font = 'bold 27px monospace';
  ink.fillText('P A I D', -45, 10, 90);
  return page;
}

export function drawPhoto(photo: HTMLCanvasElement) {
  const ctx = photo.getContext('2d')!;
  ctx.fillStyle = '#32685c';
  ctx.fillRect(0, 0, photo.width, photo.height);
  ctx.save();
  ctx.rotate(-0.12);
  ctx.fillStyle = '#709483';
  for (let p = -200; p < 1300; p += 40) {
    ctx.fillRect(-200, p, 1300, 1);
    ctx.fillRect(p, 0, 1, 1300);
  }
  ctx.restore();
  ctx.shadowColor = '#081814';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  ctx.beginPath();
  for (const { x, y } of paper) ctx.lineTo((x * photo.width) / 100, (y * photo.height) / 100);
  ctx.closePath();
  ctx.fill();
  projectPage(photo, receipt(), paper, 'photo');
}
