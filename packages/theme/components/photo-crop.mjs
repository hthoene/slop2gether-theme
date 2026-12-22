export const originalCrop = Object.freeze({ ratio: 0, rotation: 0, zoom: 100, x: 50, y: 50 });

export function rotatePhotoCrop(value) {
  return { ...value, rotation: (value.rotation + 90) % 360, x: 100 - value.y, y: value.x };
}

export function photoCropRect(width, height, value) {
  const sideways = value.rotation % 180 !== 0;
  const w = sideways ? height : width;
  const h = sideways ? width : height;
  const ratio = value.ratio || w / h;
  const scale = 100 / value.zoom;
  const cropWidth = Math.min(w, h * ratio) * scale;
  const cropHeight = Math.min(h, w / ratio) * scale;
  const maxX = w - cropWidth < 0.001 ? 0 : w - cropWidth;
  const maxY = h - cropHeight < 0.001 ? 0 : h - cropHeight;
  return {
    x: (maxX * value.x) / 100,
    y: (maxY * value.y) / 100,
    width: cropWidth,
    height: cropHeight,
    maxX,
    maxY,
  };
}

export function photoCropStyles(width, rotation, rect) {
  const ratio = rect.width / rect.height;
  return {
    frame: { aspectRatio: String(ratio), width: `min(90cqw, ${90 * ratio}cqh)` },
    image: {
      width: `${(width / rect.width) * 100}%`,
      left: `${50 + ((rect.maxX / 2 - rect.x) / rect.width) * 100}%`,
      top: `${50 + ((rect.maxY / 2 - rect.y) / rect.height) * 100}%`,
      transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
    },
  };
}
