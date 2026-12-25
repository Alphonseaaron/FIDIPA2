import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds a 100% self-contained static site into new_static_site/ for direct cPanel upload
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'new_static_site',
    emptyOutDir: true,
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion', 'lucide-react'],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
