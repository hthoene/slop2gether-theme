import { globSync, readFileSync } from 'node:fs';
import { ignored } from './ignore.mjs';

const maxWidth = 120;
const maxLines = 300;

function codeWidth(line) {
  const code = line
    .replace(/(?:https?:\/\/|data:)[^\s'"\x60)]+/g, '…')
    .replace(/(\b(?:import|from)\s*\(?\s*['"])[^'"]+(['"])/g, '$1…$2');
  return [...code].length;
}

for (const file of globSync('**/*.{js,mjs,cjs,ts,tsx,css,html}', { exclude: ignored })) {
  const lines = readFileSync(file, 'utf8').replace(/\n$/, '').split('\n');

  if (lines.length > maxLines) {
    console.warn(
      `${file}:1: warning max-lines: ${lines.length} lines. Review the file's responsibilities.`,
    );
  }

  for (const [index, line] of lines.entries()) {
    if (codeWidth(line) > maxWidth) {
      console.error(
        `${file}:${index + 1}: error max-len: Wrap this line at ${maxWidth} characters.`,
      );
      process.exitCode = 1;
    }
  }
}
