function checkRate(frameRate) {
  if (!Number.isInteger(frameRate) || frameRate < 1 || frameRate > 100) {
    throw new RangeError('Timecode requires an integer frame rate from 1 to 100.');
  }
}

export function formatTimecode(frame, frameRate) {
  checkRate(frameRate);
  if (!Number.isInteger(frame) || frame < 0 || frame >= 360000 * frameRate) {
    throw new RangeError('Expected a whole frame between zero and 100 hours (exclusive).');
  }
  const seconds = Math.floor(frame / frameRate);
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
    frame % frameRate,
  ]
    .map((part) => String(part).padStart(2, '0'))
    .join(':');
}

export function parseTimecode(text, frameRate) {
  checkRate(frameRate);
  const value = text.trim();
  if (!/^(?:\d{1,8}|\d{2}:\d{2}:\d{2}:\d{2})$/.test(value)) return null;
  const digits = value.replaceAll(':', '').padStart(8, '0');
  const hours = Number(digits.slice(0, 2));
  const minutes = Number(digits.slice(2, 4));
  const seconds = Number(digits.slice(4, 6));
  const frames = Number(digits.slice(6));
  if (minutes > 59 || seconds > 59 || frames >= frameRate) return null;
  return ((hours * 60 + minutes) * 60 + seconds) * frameRate + frames;
}
