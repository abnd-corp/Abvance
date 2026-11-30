import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Sans 0.0.0.0, le serveur n'écoute que dans le conteneur et reste
    // injoignable depuis la machine hôte.
    host: '0.0.0.0',
    port: 5173,
    // Le code est monté depuis l'hôte : sans scrutation, les modifications
    // de fichiers ne remontent pas jusqu'au conteneur.
    watch: { usePolling: true, interval: 300 },
  },
});
