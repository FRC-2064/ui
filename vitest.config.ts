import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        // Pure modules -- no DOM, no Svelte compiler.
        test: { name: 'unit', include: ['src/lib/**/*.test.ts'], exclude: ['src/lib/**/*.dom.test.ts'], environment: 'node' }
      },
      {
        plugins: [svelte()],
        resolve: { conditions: ['browser'] },
        // Anything needing a document, or runes compiled -- `*.dom.test.ts`.
        test: {
          name: 'dom',
          include: ['src/lib/**/*.dom.test.ts'],
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.dom.ts']
        }
      }
    ]
  }
});
