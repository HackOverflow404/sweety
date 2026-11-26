import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The client always calls relative /api URLs; in dev Vite forwards them to the API,
    // in Docker nginx does. No CORS and no API URL baked into the build.
    proxy: {
      '/api': process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:4000',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    css: false,
  },
});
