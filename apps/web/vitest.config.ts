import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: false,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    exclude: ['node_modules', 'dist', 'e2e'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.{test,spec}.{ts,tsx}',
        'src/test/**',
        'src/main.tsx',
        'src/vite-env.d.ts',
        'src/data/types.ts',
      ],
      thresholds: {
        // Per-glob thresholds enforce coverage where tests exist; untested
        // pages don't fail CI. Ratchet additional globs in as their tests land.
        'src/lib/format.ts': { lines: 90, functions: 90, branches: 80, statements: 90 },
        'src/features/trace/trace.ts': { lines: 90, functions: 90, branches: 80, statements: 90 },
      },
    },
  },
});
