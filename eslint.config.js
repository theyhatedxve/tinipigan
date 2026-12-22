// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: [
      'dist/*', 'desktop/dist/**', 'desktop/out/**', 'desktop/.npm-cache/**',
      'desktop/tauri/dist/**', 'desktop/tauri/src-tauri/target/**',
    ],
  },
]);
