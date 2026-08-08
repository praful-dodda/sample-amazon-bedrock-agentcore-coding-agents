import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The backend API target: can be overridden with VITE_API_TARGET env var.
// Defaults to port 8000 (the backend dev port per the shared contract).
const apiTarget = process.env.VITE_API_TARGET || 'http://localhost:8000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    strictPort: true,
    proxy: {
      // Proxy /api requests to the backend dev server so the Vite dev server
      // and the backend can run on different ports without CORS issues.
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  build: {
    // Output to the backend's public/ directory so the backend can serve
    // the frontend as static files from the same origin in production.
    outDir: '../public',
    emptyOutDir: true,
  },
  preview: {
    port: 3000,
    host: true,
    strictPort: true,
  },
});
