export function formatComponentImports(
  components: readonly { name: string; spec: string }[],
  includeBase?: boolean,
): {
  css: string;
  react: string;
};
