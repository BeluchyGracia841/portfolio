import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Three.js est chargé à part, après le texte : sa taille est normale.
  build: { chunkSizeWarningLimit: 800 },
});
