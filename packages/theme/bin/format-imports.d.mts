export function formatComponentImports(components: readonly { name: string; spec: string }[]): {
  css: string;
  react: string;
};
