import { execFileSync, spawn } from 'node:child_process';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { components } from '../components.mjs';
import theme from '../../packages/theme/package.json' with { type: 'json' };

const root = join(import.meta.dirname, '../..');
const skill = 'skills/slop2gether-ui';
const guide = 'packages/theme/README.md';
const repository = 'https://github.com/hthoene/slop2gether-theme';
const packagedGuide = `node_modules/${theme.name}/README.md`;
const read = (path) => readFileSync(join(root, path), 'utf8');

function report(path, message, index, source = '') {
  const line = index === undefined ? '' : `:${source.slice(0, index).split('\n').length}`;
  console.error(`${path}${line}: ${message}`);
  process.exitCode = 1;
}

function relativeLinks(source) {
  const links = source.matchAll(/\]\((?![a-z]+:|#)([^)#\s]+)/g);
  return Array.from(links, ({ 1: target, index }) => ({ target, index }));
}

const names = components.map(({ name }) => name);
const compound = names.filter((name) => /[a-z][A-Z]/.test(name)).join('|');
const single = names.filter((name) => !/[a-z][A-Z]/.test(name)).join('|');
const modes = globSync('*.css', { cwd: join(root, 'packages/theme/modes') });
const modeNames = modes.map((file) => file.slice(0, -4)).join('|');
const facts = [
  ['a component name', new RegExp(`\\b(?:${compound})(?:Props)?\\b`, 'g')],
  // Names such as Select are also ordinary words at the start of a sentence.
  ['a component name', new RegExp(`(?<=[\\w,;:] |[\`<]|\\w\\n *)(?:${single})(?:Props)?\\b`, 'g')],
  ['a theme token, attribute, class or command', /[\w.-]*s2g-[\w-]*/g],
  ['a package import path', /@slop2gether\/[\w./-]*/g],
  ['a repository path', /\b(?:catalog|packages|tools|examples)\/[\w./-]*/g],
  ['a color value', /#(?:[\da-f]{6}|[\da-f]{3})\b/gi],
  ['a mode name', new RegExp(`\\b(?:${modeNames})\\b`, 'gi')],
];

function checkSkill() {
  for (const path of globSync(`${skill}/**/*.md`, { cwd: root })) {
    const source = read(path);
    for (const { target, index } of relativeLinks(source)) {
      if (!existsSync(join(root, dirname(path), target))) {
        report(path, `Missing link target ${target}.`, index, source);
      }
    }
    // Blank out the entry points and external links. Their titles can contain ordinary names.
    const text = source.replace(/\[[^\]]*\]\(https:[^)]*\)/g, (link) =>
      link.replace(/[^\n]/g, ' '),
    );
    const prose = text.replaceAll(packagedGuide, ' '.repeat(packagedGuide.length));
    for (const [kind, pattern] of facts) {
      for (const { 0: match, index } of prose.matchAll(pattern)) {
        report(
          path,
          `“${match}” is ${kind}. Document it in the catalog or ${guide}.`,
          index,
          source,
        );
      }
    }
  }
  const entry = read(`${skill}/SKILL.md`);
  for (const target of [packagedGuide, '`AGENTS.md`', `](${repository})`]) {
    if (!entry.includes(target)) report(`${skill}/SKILL.md`, `Name the entry point ${target}.`);
  }
}

function checkPackage() {
  const args = ['pack', '--dry-run', '--json', '--ignore-scripts', '--offline'];
  const output = execFileSync('npm', args, { cwd: join(root, 'packages/theme'), encoding: 'utf8' });
  const files = new Set(JSON.parse(output)[0].files.map(({ path }) => path));
  const linked = relativeLinks(read(guide)).map(({ target }) => posix.normalize(target));
  const specs = components.map(({ spec }) => `catalog/${spec}`);
  const tools = Object.values(theme.bin);
  for (const path of ['README.md', 'catalog/manifest.json', ...tools, ...specs, ...linked]) {
    if (!files.has(path)) report('packages/theme/package.json', `The package omits ${path}.`);
  }
}

function section(path, start, end) {
  const source = read(path);
  const from = source.indexOf(`\n${start}\n`);
  const to = source.indexOf(`\n${end}\n`, from);
  if (from < 0 || to < 0) {
    report(path, `Keep the section between “${start}” and “${end}”.`);
    return '';
  }
  return source.slice(from, to);
}

function run(path, command, local) {
  return new Promise((resolve) => {
    const child = spawn(local, { cwd: root, shell: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    let errors = '';
    child.stdout.on('data', (chunk) => (output += chunk));
    child.stderr.on('data', (chunk) => (errors += chunk));
    child.on('close', (code) => {
      if (code || !output.trim()) report(path, `“${command}” failed. ${errors.trim()}`);
      resolve();
    });
  });
}

function entryCommands() {
  const installed = section(guide, '## Start here', '## Use another language');
  const checkout = section('AGENTS.md', '## Use the theme', '### Studio guidelines');
  const commands = [];
  for (const [command, bin, args] of installed.matchAll(/^npm exec --offline -- (\S+) (.+)$/gm)) {
    const local = theme.bin[bin] ? `node packages/theme/${theme.bin[bin]} ${args}` : 'exit 1';
    commands.push([guide, command, local]);
  }
  for (const [, command] of checkout.matchAll(/`(node tools\/[^`]+)`/g)) {
    commands.push(['AGENTS.md', command, command]);
  }
  for (const path of [guide, 'AGENTS.md']) {
    if (!commands.some(([source]) => source === path)) report(path, 'Show the search commands.');
  }
  return commands;
}

checkSkill();
await Promise.all([...entryCommands().map((command) => run(...command)), checkPackage()]);
