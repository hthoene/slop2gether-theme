export function number(value: number) {
  return new Intl.NumberFormat('de').format(value);
}

/** A count with the singular or plural that follows it. */
export function counted(count: number, one: string, many: string) {
  return `${number(count)} ${count === 1 ? one : many}`;
}
