import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Relative base so the build works from any sub-path, e.g. GitHub Pages
// (https://<user>.github.io/<repo>/). Routing uses HashRouter, so no server rewrites are needed.
export default defineConfig({
  base: './',
  build: {
    // Inline small images (the logo) as data URIs so the single-file preview works.
    assetsInlineLimit: 200_000,
  },
  plugins: [react(), tailwindcss()],
})
