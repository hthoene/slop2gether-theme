import type { Extension } from '@codemirror/state';

export type CodeLanguage =
  'javascript' | 'jsx' | 'typescript' | 'tsx' | 'css' | 'html' | 'json' | 'markdown' | 'yaml';

// The packaged JavaScript support adds English snippets that a project could not translate.
async function script(
  name: 'javascriptLanguage' | 'jsxLanguage' | 'typescriptLanguage' | 'tsxLanguage',
) {
  const module = await import('@codemirror/lang-javascript');
  const language = module[name];
  return [
    language.extension,
    language.data.of({ autocomplete: module.localCompletionSource }),
    name.startsWith('js') || name.startsWith('tsx') ? module.autoCloseTags : [],
  ];
}

/** Each language is a separate download that starts when an editor first needs it. */
export const codeLanguages: Record<CodeLanguage, () => Promise<Extension>> = {
  javascript: () => script('javascriptLanguage'),
  jsx: () => script('jsxLanguage'),
  typescript: () => script('typescriptLanguage'),
  tsx: () => script('tsxLanguage'),
  css: async () => (await import('@codemirror/lang-css')).css(),
  html: async () => (await import('@codemirror/lang-html')).html(),
  json: async () => (await import('@codemirror/lang-json')).json(),
  markdown: async () => (await import('@codemirror/lang-markdown')).markdown(),
  yaml: async () => (await import('@codemirror/lang-yaml')).yaml(),
};
