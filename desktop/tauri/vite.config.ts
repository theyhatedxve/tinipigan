import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    alias: {
      '@mobile-logic': fileURLToPath(new URL('../../src/logic', import.meta.url)),
    },
  },
  server: {
    fs: {
      allow: ['../..'],
    },
    watch: {
      ignored: ['**/src-tauri/**'],
    },
  },
});
