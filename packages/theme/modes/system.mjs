export function watchSystemTheme(onChange) {
  const light = globalThis.matchMedia?.('(prefers-color-scheme: light)');
  const update = () => onChange(light?.matches ? 'daylight' : 'keynote');
  update();
  light?.addEventListener('change', update);
  return () => light?.removeEventListener('change', update);
}
