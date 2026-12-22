const physical = {
  'block-start': ['top'],
  'block-end': ['bottom'],
  'inline-start': ['left'],
  'inline-end': ['right'],
  block: ['top', 'bottom'],
  inline: ['left', 'right'],
};
const sides = ['top', 'bottom', 'left', 'right'];
const parts = {
  animation: ['name', 'duration', 'timing-function', 'delay', 'iteration-count'],
  background: ['color', 'image', 'position', 'size', 'repeat', 'origin', 'clip', 'attachment'],
  container: ['name', 'type'],
  flex: ['grow', 'shrink', 'basis'],
  'list-style': ['type', 'position', 'image'],
  outline: ['color', 'style', 'width'],
  overflow: ['x', 'y'],
  'text-decoration': ['line', 'color', 'style', 'thickness'],
  transition: ['property', 'duration', 'timing-function', 'delay', 'behavior'],
};
const shorthands = {
  'flex-flow': ['flex-direction', 'flex-wrap'],
  font: ['font-family', 'font-size', 'font-style', 'font-variant-numeric', 'font-weight'].concat(
    'line-height',
  ),
  gap: ['row-gap', 'column-gap'],
  'grid-area': ['grid-row-start', 'grid-column-start', 'grid-row-end', 'grid-column-end'],
  'grid-column': ['grid-column-start', 'grid-column-end'],
  'grid-row': ['grid-row-start', 'grid-row-end'],
  'grid-template': ['grid-template-areas', 'grid-template-columns', 'grid-template-rows'],
  'inline-size': ['width'],
  'block-size': ['height'],
  'place-content': ['align-content', 'justify-content'],
  'place-items': ['align-items', 'justify-items'],
  'place-self': ['align-self', 'justify-self'],
};
const box = /^(margin|padding|inset|scroll-margin|scroll-padding)(?:-(.+))?$/;
const edges = [...Object.keys(physical), ...sides].join('|');
const border = new RegExp(`^border(?:-(${edges}))?(?:-(color|style|width))?$`);

function names(property, value) {
  if (sides.includes(property)) return [`inset-${property}`];
  if (/^border-.*radius$/.test(property)) return ['border-radius'];
  const [isBox, area, boxSide] = property.match(box) ?? [];
  if (isBox) {
    return (boxSide ? (physical[boxSide] ?? [boxSide]) : sides).map((side) => `${area}-${side}`);
  }
  const [isBorder, side, aspect] = property.match(border) ?? [];
  if (isBorder) {
    // Without a line its color does not show.
    const aspects = /^(?:0|none)$/.test(value) ? ['style', 'width'] : ['color', 'style', 'width'];
    return (side ? (physical[side] ?? [side]) : sides).flatMap((edge) =>
      (aspect ? [aspect] : aspects).map((name) => `border-${edge}-${name}`),
    );
  }
  const own = parts[property]?.map((part) => `${property}-${part}`);
  const [limit, size] = property.match(/^(min|max)-(inline|block)-size$/)?.slice(1) ?? [];
  if (limit) return [`${limit}-${size === 'inline' ? 'width' : 'height'}`];
  return own ?? shorthands[property] ?? [property];
}

/** Map a declaration to the single properties it sets, in left-to-right writing. */
export function longhands({ prop, value, important }) {
  const text = value.replace(/\s+/g, ' ') + (important ? ' !important' : '');
  // One value for all sides or corners means the same in every notation.
  const label =
    /^(?:margin|padding|inset|border.*radius$)/.test(prop) && !/ (?![^(]*\))/.test(text)
      ? text
      : `${prop}: ${text}`;
  return Object.fromEntries(names(prop, value).map((name) => [name, label]));
}
