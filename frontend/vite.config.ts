import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Build output goes to dist/ at the repository root so the backend
// can serve it from the same origin (no CORS needed).
// The backend should be configured to serve static files from ../dist
// (relative to the backend entry) or equivalently from the project root dist/.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: path.resolve(__dirname, '../dist'),
    emptyOutDir: true,
  },
});
