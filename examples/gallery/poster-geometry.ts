import type { SelectionBox } from '@slop2gether/react';
import type { Plate, Poster, selectionBounds } from './poster-art';

type Selection = ReturnType<typeof selectionBounds>;

function rotate(x: number, y: number, angle: number) {
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return { x: cos * x - sin * y, y: sin * x + cos * y };
}

function center(box: SelectionBox) {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

function project(plate: Plate, axis: number) {
  const point = center(plate);
  const local = rotate(point.x, point.y, -axis);
  const unit = rotate(1, 0, plate.round ? 0 : (plate.angle ?? 0) - axis);
  const span = (a: number, b: number) =>
    plate.shape === 'Ellipse' ? Math.hypot(a, b) : Math.abs(a) + Math.abs(b);
  const width = span(unit.x * plate.width, unit.y * plate.height);
  const height = span(unit.y * plate.width, unit.x * plate.height);
  return { x: local.x - width / 2, y: local.y - height / 2, width, height };
}

export function extent(plates: Plate[], axis = 0): SelectionBox {
  const boxes = plates.map((plate) => project(plate, axis));
  const x = Math.min(...boxes.map((box) => box.x));
  const y = Math.min(...boxes.map((box) => box.y));
  const width = Math.max(...boxes.map((box) => box.x + box.width)) - x;
  const height = Math.max(...boxes.map((box) => box.y + box.height)) - y;
  const point = rotate(x + width / 2, y + height / 2, axis);
  return { x: point.x - width / 2, y: point.y - height / 2, width, height };
}

export function selectionFrame(poster: Poster, selection: Selection) {
  // A stable reference keeps mixed angles and the pivot intact across layer reordering.
  const ids = selection.flatMap((box) => box.visibleIds).sort();
  const angle = poster.art[ids[0]].angle ?? 0;
  const plates = ids.map((id) => poster.art[id]);
  return { ...extent(plates, angle), angle };
}

export function rotationSide(frame: SelectionBox) {
  const point = center(frame);
  const reach = rotate(0, -frame.height / 2 - 64, frame.angle ?? 0);
  const clearance = (sign: number) => {
    const x = point.x + sign * reach.x;
    const y = point.y + sign * reach.y;
    return Math.min(x, y, 480 - x, 640 - y);
  };
  return clearance(1) < Math.min(0, clearance(-1)) ? 'bottom' : 'top';
}

export function transformSelection(poster: Poster, selection: Selection, next: SelectionBox) {
  const bounds = selectionFrame(poster, selection);
  const factor = next.width / bounds.width;
  const delta = (next.angle ?? 0) - bounds.angle;
  const origin = center(bounds);
  const target = center(next);
  const art = { ...poster.art };
  for (const id of selection.flatMap((box) => box.ids)) {
    const plate = art[id];
    const point = center(plate);
    const offset = rotate(point.x - origin.x, point.y - origin.y, delta);
    const width = plate.width * factor;
    const height = plate.height * factor;
    art[id] = {
      ...plate,
      x: target.x + offset.x * factor - width / 2,
      y: target.y + offset.y * factor - height / 2,
      width,
      height,
      scale: (plate.scale ?? 1) * factor,
      angle: ((plate.angle ?? 0) + delta) % 360,
    };
  }
  return { ...poster, art };
}
