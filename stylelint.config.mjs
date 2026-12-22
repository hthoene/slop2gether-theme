import { ignored } from './tools/checks/ignore.mjs';

export default {
  extends: ['stylelint-config-recommended'],
  ignoreFiles: ignored,
  overrides: [
    {
      files: ['packages/theme/components/**/*.css'],
      rules: {
        'color-no-hex': true,
        'color-named': 'never',
        // React writes the value attribute on every keystroke. Inside :has() it makes Chrome check
        // large parts of the page again, even without the component on it.
        'selector-disallowed-list': [/:has\([^{]*\[value\b/],
        'declaration-property-value-disallowed-list': {
          '/.*/': [/\b(?:rgba?|hsla?|hwb|(?:ok)?l(?:ab|ch)|color)\(\s*(?!\s|var\(|from\s)/i],
        },
      },
    },
  ],
};
