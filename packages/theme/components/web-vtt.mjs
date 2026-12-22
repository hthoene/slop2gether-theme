const timing = /^\s*((?:\d+:)?\d\d:\d\d\.\d{3})\s+-->\s+((?:\d+:)?\d\d:\d\d\.\d{3})/;
const entities = { amp: '&', lt: '<', gt: '>', nbsp: '\u00a0', lrm: '\u200e', rlm: '\u200f' };

function seconds(time) {
  return time.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

function plain(text) {
  return text
    .replace(/<[^>]*>/g, '')
    .replace(/&(\w+);/g, (entity, name) => entities[name] ?? entity)
    .replace(/[ \t\n]+/g, ' ')
    .trim();
}

export function parseWebVtt(source) {
  const blocks = source
    .replace(/\r\n?/g, '\n')
    .trim()
    .split(/\n{2,}/);
  return blocks.flatMap((block) => {
    const lines = block.split('\n');
    const index = lines.findIndex((line) => timing.test(line));
    // Notes and styles have no timing line. An identifier may take up one line before it.
    if (index < 0 || index > 1) return [];
    const [, start, end] = timing.exec(lines[index]);
    const body = lines.slice(index + 1).join('\n');
    const speaker = /^\s*<v(?:\.[^\s>]*)?\s+([^>]+)>/.exec(body)?.[1];
    const cue = { start: seconds(start), end: seconds(end), text: plain(body) };
    return [speaker ? { ...cue, speaker: plain(speaker) } : cue];
  });
}
