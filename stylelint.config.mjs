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
        'declaration-property-value-disallowed-list': {
          '/.*/': [/\b(?:rgba?|hsla?|hwb|(?:ok)?l(?:ab|ch)|color)\(\s*(?!\s|var\(|from\s)/i],
        },
      },
    },
  ],
};
