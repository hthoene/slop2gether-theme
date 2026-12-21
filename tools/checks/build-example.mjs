import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const compiler = fileURLToPath(import.meta.resolve('typescript/bin/tsc'));
const projects = ['packages/react', 'examples/newsletters'];

function compile(...args) {
  const result = spawnSync(process.execPath, [compiler, ...args], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// Share the compiler on clean builds. With cached outputs, keep checking input contents
// even when restored files have older timestamps than the build information.
if (projects.some((project) => existsSync(`${project}/dist/.tsbuildinfo`))) {
  for (const project of projects) compile('-p', project);
} else {
  compile('-b', ...projects);
}
