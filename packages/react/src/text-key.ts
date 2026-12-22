type Text = string | ((...values: never[]) => string);

/* Changes only with the wording, so new inline functions do not reconnect a component. */
export function textKey(texts: Record<string, Text>) {
  const samples = ['1', '2'] as never[];
  return JSON.stringify(
    Object.values(texts).map((text) => (typeof text === 'function' ? text(...samples) : text)),
  );
}
