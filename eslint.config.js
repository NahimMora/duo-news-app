const nextConfig = require('eslint-config-next');

module.exports = [
  ...nextConfig,
  {
    ignores: ['generated/**'],
  },
  {
    files: ['app/admin/**/*.tsx'],
    rules: {
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    files: ['components/shared/AdSlot.tsx'],
    rules: {
      '@next/next/no-img-element': 'off',
    },
  },
  {
    files: ['components/shared/ThemeToggle.tsx'],
    rules: {
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  {
    files: ['components/layout/Header.tsx'],
    rules: {
      'react-hooks/set-state-in-effect': 'off',
    },
  },
];
