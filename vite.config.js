import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [
    vue()
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname || '.', './resources/js'),
    },
  },
  server: {
    port: 3000,
    host: true
  }
});
