import { resolve } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  root: resolve(__dirname, 'tools'),
  publicDir: resolve(__dirname, 'tools/public'),
  plugins: [tailwindcss(), svelte()],
  resolve: {
    alias: {
      $lib: resolve(__dirname, 'src/lib')
    }
  },
  build: {
    outDir: resolve(__dirname, 'dist-tools'),
    emptyOutDir: true
  },
  server: {
    port: 5175,
    fs: {
      allow: [resolve(__dirname)]
    }
  }
});
