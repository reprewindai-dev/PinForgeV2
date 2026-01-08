import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Vite configuration for the PinForge V2 front‑end.  Vite handles
 * bundling our React code and applying plugins like Tailwind and
 * PostCSS.  See https://vitejs.dev/ for full documentation.
 */
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
  server: {
    port: 5173,
  },
});