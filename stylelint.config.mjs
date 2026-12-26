import { ignored } from './tools/checks/ignore.mjs';

// Either form makes Chrome check the whole page again on every focus change: :focus-visible inside
// :has(), or :focus inside a :has() without an element, class or & in front of it.
// Skips balanced parentheses, so `:has(…) > :focus-visible` stays allowed.
const inHas = String.raw`:has\((?:[^()]|\(|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*`;
const slowFocus = [
  new RegExp(inHas + ':focus-visible'),
  new RegExp(String.raw`(?:^|[\s>+~,])` + inHas + ':focus'),
];

export default {
  extends: ['stylelint-config-recommended'],
  ignoreFiles: ignored,
  rules: { 'selector-disallowed-list': slowFocus },
  overrides: [
    {
      files: ['packages/theme/components/**/*.css'],
      rules: {
        'color-no-hex': true,
        'color-named': 'never',
        // React writes the value attribute on every keystroke. Inside :has() it makes Chrome check
        // large parts of the page again, even without the component on it.
        'selector-disallowed-list': [/:has\([^{]*\[value\b/, ...slowFocus],
        'declaration-property-value-disallowed-list': {
          '/.*/': [/\b(?:rgba?|hsla?|hwb|(?:ok)?l(?:ab|ch)|color)\(\s*(?!\s|var\(|from\s)/i],
        },
      },
    },
  ],
};
