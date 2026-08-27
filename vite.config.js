import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    target: 'es2018',
    cssMinify: true,
    assetsInlineLimit: 4096,
  },
  server: {
    host: true,
    port: 5173,
  },
})