import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Bootstrap 5.3 ainda usa @import e funções globais do Sass.
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
        quietDeps: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/setupTests.jsx'],
    css: false,
    include: ['src/**/*.test.{js,jsx}'],
  },
});
