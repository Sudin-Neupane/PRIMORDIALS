import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// CivicFlow — Vite configuration.
// Public env vars are read from .env (prefix REACT_APP_* for parity with the
// brief, or VITE_* if you prefer — api.js normalises both).
export default defineConfig({
  plugins: [react()],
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
          charts: ['recharts'],
          maps: ['leaflet'],
          auth: ['firebase/app', 'firebase/auth'],
        },
      },
    },
  },
});
