import globals from 'globals';

export default [
  { ignores: ['dist/', 'node_modules/', '.impeccable/', '.superpowers/'] },
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.browser, ...globals.node } },
    rules: { 'no-undef': 'error', 'no-unused-vars': ['warn', { args: 'none' }], 'no-import-assign': 'error' },
  },
];
