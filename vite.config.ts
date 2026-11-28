import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { vercelApiDevPlugin } from './vite.api-plugin';

export default defineConfig({
  plugins: [vue(), tailwindcss(), vercelApiDevPlugin()],
  server: {
    watch: {
      ignored: [
        fileURLToPath(new URL('./assets/**', import.meta.url)),
        '**/.local-db.json',
      ],
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          'ui-vendor': ['@headlessui/vue', 'lucide-vue-next'],
        },
      },
    },
  },
});
