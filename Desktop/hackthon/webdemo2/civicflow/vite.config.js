import { defineConfig } from 'vite';

// CivicFlow — Vite configuration.
// Public env vars are read from .env (prefix REACT_APP_* for parity with the
// brief, or VITE_* if you prefer — api.js normalises both).
export default defineConfig({
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'react',
  },
  server: {
    port: 5173,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          maps: ['leaflet'],
          auth: ['firebase/app', 'firebase/auth'],
        },
      },
    },
  },
});
