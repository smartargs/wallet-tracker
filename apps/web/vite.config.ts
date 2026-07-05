import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    // Hard-dedupe: stop Vite's pre-bundler from inlining a second React copy
    // into deps. Without this, hooks called by deps run against a different
    // React instance than the app tree and useEffect returns null.
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: ['react', 'react-dom', '@supabase/supabase-js', '@xyflow/react', '@dagrejs/dagre'],
  },
  build: {
    target: 'es2022',
    sourcemap: 'hidden',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'graph-vendor': ['@xyflow/react', '@dagrejs/dagre'],
        },
      },
    },
  },
});
