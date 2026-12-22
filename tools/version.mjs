// Keep one version in both packages, the lockfile, the installation commands and the changelog.
// Without arguments this checks them. Pass a version to set it, or --notes to print release notes.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const guides = ['README.md', 'AGENTS.md', 'packages/theme/README.md', 'packages/react/README.md'];
const releases = 'https://github.com/hthoene/slop2gether-theme/releases/download';
const read = (path) => readFileSync(join(root, path), 'utf8');

function editJson(path, edit) {
  const data = JSON.parse(read(path));
  edit(data);
  return JSON.stringify(data, null, 2) + '\n';
}

function versionedFiles(version) {
  const setTheme = (data) => (data.version = version);
  const setReact = (data) => {
    data.version = version;
    data.peerDependencies['@slop2gether/theme'] = version;
  };
  const archive = /releases\/download\/[^/\s]+\/slop2gether-(theme|react)-[^\s`]+?\.tgz/g;
  return {
    'packages/theme/package.json': editJson('packages/theme/package.json', setTheme),
    'packages/react/package.json': editJson('packages/react/package.json', setReact),
    'package-lock.json': editJson('package-lock.json', ({ packages }) => {
      setTheme(packages['packages/theme']);
      setReact(packages['packages/react']);
    }),
    ...Object.fromEntries(
      guides.map((path) => [
        path,
        read(path).replace(
          archive,
          (_, name) => `releases/download/v${version}/slop2gether-${name}-${version}.tgz`,
        ),
      ]),
    ),
  };
}

function changes(version) {
  const sections = read('CHANGELOG.md').split(/^## /m);
  const section = sections.find((text) => text.startsWith(`${version}\n`));
  return section?.slice(version.length).trim();
}

function releaseNotes(version) {
  const url = (name) => `${releases}/v${version}/slop2gether-${name}-${version}.tgz`;
  const install = 'npm install --allow-remote=root';
  return `${changes(version)}

## Install

Theme and React components:

\`\`\`sh
${install} ${url('theme')} ${url('react')}
\`\`\`

Theme only:

\`\`\`sh
${install} ${url('theme')}
\`\`\`
`;
}

const [argument] = process.argv.slice(2);
const { version } = JSON.parse(read('packages/theme/package.json'));

if (argument === '--notes') {
  process.stdout.write(releaseNotes(version));
} else if (argument) {
  if (!/^\d+\.\d+\.\d+$/.test(argument)) throw new Error('Pass a version such as 0.2.0.');
  for (const [path, content] of Object.entries(versionedFiles(argument))) {
    writeFileSync(join(root, path), content);
  }
  if (!changes(argument))
    console.log(`Describe the changes in CHANGELOG.md under “## ${argument}”.`);
} else {
  const problems = Object.entries(versionedFiles(version))
    .filter(([path, content]) => read(path) !== content)
    .map(
      ([path]) => `${path} differs from version ${version}. Run “npm run set-version ${version}”.`,
    );
  if (!changes(version)) problems.push(`CHANGELOG.md has no changes under “## ${version}”.`);
  for (const problem of problems) console.error(problem);
  if (problems.length) process.exitCode = 1;
}
