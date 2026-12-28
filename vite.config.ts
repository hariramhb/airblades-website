import { defineConfig } from 'vite';
// base './' so the built site works from any folder or a GitHub Pages sub-path
export default defineConfig({ base: './', build: { target: 'es2022', assetsInlineLimit: 0 } });
