import { parse, type Node, type Options, type Program } from 'acorn';
import type { CodeProblem } from '@slop2gether/react';
import type { ProjectFile } from './treadle-project';

export type FileProblem = CodeProblem & { file: string; severity: 'error' | 'warning' };
type Place = { file: string; line: number };
/** Code between the addresses of imported files. The sandbox fills those in. */
export type Module = { id: string; parts: (string | { id: string })[] };
type Import = { node: Node; path: string; names: { name: string; node: Node }[] };
type Checked = {
  file: ProjectFile;
  problems: FileProblem[];
  imports: Import[];
  exports: Set<string>;
  loops: Node[];
};
type Loose = Node & Record<string, unknown>;

const options: Options = { ecmaVersion: 'latest', sourceType: 'module', locations: true };
export const fileName = (path: string) => path.slice(path.lastIndexOf('/') + 1);

function isNode(value: unknown): value is Loose {
  return typeof value === 'object' && value !== null && 'type' in value && 'start' in value;
}

function walk(node: Node, visit: (node: Loose, parent?: Loose, key?: string) => void) {
  (function step(current: Loose, parent?: Loose, key?: string) {
    visit(current, parent, key);
    for (const [name, value] of Object.entries(current)) {
      for (const child of Array.isArray(value) ? value : [value]) {
        if (isNode(child)) step(child, current, name);
      }
    }
  })(node as Loose);
}

function placeOf({ loc }: Node) {
  const { start, end } = loc!;
  const last = end.line === start.line ? { endColumn: end.column + 1 } : {};
  return { line: start.line, column: start.column + 1, ...last };
}

function syntaxError(file: string, code: string, error: unknown, shift = 0): FileProblem {
  type Raised = SyntaxError & { pos: number; loc?: { line: number; column: number } };
  const { message, loc, pos } = error as Raised;
  const ended = pos - shift >= code.trimEnd().length;
  const text = message.replace(/ \(\d+:\d+\)$/, '');
  const column = (loc?.column ?? 0) + 1 - (loc?.line === 1 ? shift : 0);
  return {
    file,
    severity: 'error',
    line: loc?.line ?? 1,
    column: Math.max(1, column),
    message: ended
      ? 'The file ends too early. A bracket or quote may still be open.'
      : text === 'Unexpected token'
        ? 'This does not fit here. Look just before it.'
        : text,
  };
}

function checkJson(file: ProjectFile): FileProblem[] {
  try {
    JSON.parse(file.text);
    return [];
  } catch {
    try {
      const problems: FileProblem[] = [];
      walk(parse(`(${file.text}\n)`, options), (node) => {
        const quote = typeof node.raw === 'string' && node.raw.startsWith("'");
        if ((node.type !== 'Identifier' && !quote) || problems.length) return;
        const place = placeOf(node);
        const message = 'JSON needs double quotes here.';
        problems.push({ file: file.id, severity: 'error', ...place, message });
      });
      const message = 'JSON allows no comments and no comma after the last entry.';
      return problems.length ? problems : [{ file: file.id, severity: 'error', line: 1, message }];
    } catch (error) {
      return [syntaxError(file.id, file.text, error, 1)];
    }
  }
}

function unusedNames(program: Program, file: string): FileProblem[] {
  const declared = new Map<string, Loose>();
  const used = new Set<string>();
  walk(program, (node, parent, key) => {
    if (node.type !== 'Identifier') return;
    const name = node.name as string;
    const declares =
      (parent?.type === 'VariableDeclarator' && key === 'id') ||
      (/^Import\w*Specifier$/.test(parent?.type ?? '') && key === 'local') ||
      (parent?.type === 'FunctionDeclaration' && key === 'id');
    const names = key === 'property' || key === 'key' || key === 'imported';
    if (declares) declared.set(name, node);
    else if (!names || parent?.computed || parent?.shorthand) used.add(name);
  });
  walk(program, (node) => {
    if (!/^Export/.test(node.type) || !isNode(node.declaration)) return;
    const { id, declarations } = node.declaration as Loose;
    for (const item of [id, ...((declarations as Loose[]) ?? []).map((part) => part.id)])
      if (isNode(item)) used.add(item.name as string);
  });
  return [...declared]
    .filter(([name]) => !used.has(name))
    .map(([name, node]) => ({
      ...{ file, severity: 'warning', ...placeOf(node) },
      message: `“${name}” is never used.`,
    }));
}

export function resolvePath(from: string, target: string) {
  const parts = from.split('/').slice(0, -1);
  for (const part of target.split('/')) {
    if (part === '..') parts.pop();
    else if (part !== '.') parts.push(part);
  }
  return parts.join('/');
}

function readModule(program: Program) {
  const imports: Import[] = [];
  const exports = new Set<string>();
  const loops: Node[] = [];
  for (const statement of program.body) {
    if ('source' in statement && statement.source) {
      const specifiers = 'specifiers' in statement ? statement.specifiers : [];
      const names = specifiers.flatMap((node) => {
        if (node.type === 'ImportDefaultSpecifier') return { name: 'default', node };
        const own = 'imported' in node ? node.imported : 'local' in node ? node.local : undefined;
        if (node.type === 'ImportNamespaceSpecifier' || own?.type !== 'Identifier') return [];
        return { name: own.name, node };
      });
      imports.push({ node: statement.source, path: String(statement.source.value), names });
    }
    if (statement.type === 'ExportDefaultDeclaration') exports.add('default');
    if (statement.type !== 'ExportNamedDeclaration') continue;
    for (const { exported } of statement.specifiers)
      if (exported.type === 'Identifier') exports.add(exported.name);
    const { declaration } = statement;
    if (declaration && 'id' in declaration) exports.add(declaration.id.name);
    if (declaration && 'declarations' in declaration)
      for (const { id } of declaration.declarations)
        if (id.type === 'Identifier') exports.add(id.name);
  }
  walk(program, (node) => {
    if (/^(For|While|DoWhile)\w*Statement$/.test(node.type)) loops.push(node.body as Node);
  });
  return { imports, exports, loops };
}

const cache = new Map<string, Omit<Checked, 'file'> & { text: string; path: string }>();

function checkFile(file: ProjectFile): Checked {
  const known = cache.get(file.id);
  if (known?.text === file.text && known.path === file.path) return { ...known, file };
  const empty = { imports: [], exports: new Set<string>(), loops: [] };
  let result: Omit<Checked, 'file'> = { ...empty, problems: [] };
  if (file.path.endsWith('.json')) {
    result = { ...empty, exports: new Set(['default']), problems: checkJson(file) };
  } else if (file.path.endsWith('.js')) {
    try {
      const program = parse(file.text, options);
      result = { ...readModule(program), problems: unusedNames(program, file.id) };
    } catch (error) {
      result = { ...empty, problems: [syntaxError(file.id, file.text, error)] };
    }
  }
  cache.set(file.id, { ...result, text: file.text, path: file.path });
  return { ...result, file };
}

function checkImport(from: Checked, { node, path, names }: Import, target?: Checked) {
  const base = { file: from.file.id, severity: 'error' as const };
  if (!path.startsWith('.'))
    return [
      { ...base, ...placeOf(node), message: 'Import files of this project with ./ in front.' },
    ];
  if (!target) return [{ ...base, ...placeOf(node), message: `There is no file “${path}”.` }];
  // A file that does not parse reports its own error. Its exports are unknown until then.
  if (target.problems.some(({ severity }) => severity === 'error')) return [];
  const file = fileName(target.file.path);
  return names
    .filter(({ name }) => !target.exports.has(name))
    .map((item) => ({
      ...{ ...base, ...placeOf(item.node) },
      message:
        item.name === 'default'
          ? `${file} has no default export.`
          : `${file} does not export “${item.name}”.`,
    }));
}

/** Loops report where they are, so that an endless one can be named after it was stopped. */
function instrument(
  { file, imports, loops }: Checked,
  targets: Map<Import, string>,
  places: Place[],
) {
  if (file.path.endsWith('.json')) return ['export default ' + file.text];
  const edits: { at: number; end: number; part: string | { id: string } }[] = [];
  for (const item of imports) {
    const { start, end } = item.node;
    edits.push({ at: start + 1, end: end - 1, part: { id: targets.get(item)! } });
  }
  for (const body of loops) {
    const call = `__at(${places.push({ file: file.id, line: body.loc!.start.line }) - 1});`;
    if (body.type === 'BlockStatement') {
      edits.push({ at: body.start + 1, end: body.start + 1, part: call });
    } else {
      edits.push({ at: body.start, end: body.start, part: '{' + call });
      edits.push({ at: body.end, end: body.end, part: '}' });
    }
  }
  const parts: Module['parts'] = [];
  let position = 0;
  for (const { at, end, part } of edits.sort((a, b) => a.at - b.at)) {
    parts.push(file.text.slice(position, at), part);
    position = end;
  }
  return [...parts, file.text.slice(position)];
}

/** Read the whole project. `program` is only there when the picture can be drawn. */
export function checkProject(files: readonly ProjectFile[], entry: string) {
  const checked = new Map(files.map((file) => [file.id, checkFile(file)]));
  const byPath = new Map([...checked.values()].map((item) => [item.file.path, item]));
  const problems: FileProblem[] = [];
  const targets = new Map<Import, string>();
  for (const item of checked.values()) {
    problems.push(...item.problems);
    for (const link of item.imports) {
      const target = byPath.get(resolvePath(item.file.path, link.path));
      problems.push(...checkImport(item, link, target));
      if (target) targets.set(link, target.file.id);
    }
  }

  const modules: Module[] = [];
  const places: Place[] = [];
  const visited = new Map<string, 'open' | 'done'>();
  (function visit(id: string) {
    const item = checked.get(id);
    if (!item || visited.has(id)) return;
    visited.set(id, 'open');
    for (const link of item.imports) {
      const target = targets.get(link);
      if (!target) continue;
      if (visited.get(target) === 'open')
        problems.push({
          ...{ file: id, severity: 'error', ...placeOf(link.node) },
          message: 'These files import each other in a circle.',
        });
      else visit(target);
    }
    visited.set(id, 'done');
    modules.push({ id, parts: instrument(item, targets, places) });
  })(entry);

  const broken = problems.some(({ file, severity }) => severity === 'error' && visited.has(file));
  const order = new Map(files.map(({ id }, index) => [id, index]));
  problems.sort((a, b) => order.get(a.file)! - order.get(b.file)! || a.line - b.line);
  return {
    problems,
    exports: new Map([...checked].map(([id, item]) => [id, item.exports])),
    program: broken || !checked.has(entry) ? undefined : { modules, places },
  };
}

export type RunnableProgram = NonNullable<ReturnType<typeof checkProject>['program']>;

/** Point imports in all files to the new place of a moved file. */
export function moveFile(files: readonly ProjectFile[], id: string, path: string) {
  const moving = files.find((file) => file.id === id)!;
  const relative = (from: string, to: string) => {
    const base = from.split('/').slice(0, -1);
    const parts = to.split('/');
    while (base.length && parts.length > 1 && base[0] === parts[0]) {
      base.shift();
      parts.shift();
    }
    return (base.length ? '../'.repeat(base.length) : './') + parts.join('/');
  };
  return files.map((file) => {
    const own = file.id === id ? path : file.path;
    let { text, saved } = file;
    for (const link of [...checkFile(file).imports].reverse()) {
      const target = resolvePath(file.path, link.path);
      if (file.id !== id && target !== moving.path) continue;
      const next = relative(own, target === moving.path ? path : target);
      if (next === link.path) continue;
      const { start, end } = link.node;
      const clean = text === saved;
      text = text.slice(0, start + 1) + next + text.slice(end - 1);
      if (clean) saved = text;
    }
    return { ...file, path: own, text, saved };
  });
}
