import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes every asset path relative, so the built site works at
// https://<user>.github.io/<repo-name>/ (or any other folder) without changes.
export default defineConfig({
  plugins: [react()],
  base: './',
});
