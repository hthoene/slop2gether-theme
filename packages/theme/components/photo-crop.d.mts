export type PhotoCropValue = {
  ratio: number;
  rotation: 0 | 90 | 180 | 270;
  zoom: number;
  x: number;
  y: number;
};

export const originalCrop: Readonly<PhotoCropValue>;
export function rotatePhotoCrop(value: PhotoCropValue): PhotoCropValue;
export function photoCropRect(
  width: number,
  height: number,
  value: PhotoCropValue,
): {
  x: number;
  y: number;
  width: number;
  height: number;
  maxX: number;
  maxY: number;
};

export function photoCropStyles(
  width: number,
  rotation: PhotoCropValue['rotation'],
  rect: ReturnType<typeof photoCropRect>,
): {
  frame: { aspectRatio: string; width: string };
  image: { width: string; left: string; top: string; transform: string };
};
