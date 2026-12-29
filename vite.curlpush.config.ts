import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

function renameCurlpushEntryToIndex(): Plugin {
  return {
    name: 'rename-curlpush-entry-to-index',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const entry = bundle['curlpush.html'];
      if (entry && entry.type === 'asset') {
        entry.fileName = 'index.html';
        delete bundle['curlpush.html'];
        bundle['index.html'] = entry;
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), renameCurlpushEntryToIndex()],
  base: './',
  publicDir: false,
  esbuild: {
    target: 'es2022',
  },
  build: {
    target: 'es2022',
    outDir: 'dist-curlpush',
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(__dirname, 'curlpush.html'),
    },
  },
});
