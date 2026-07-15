import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Permite publicar en GitHub Pages (subcarpeta del repo)
  base: './',
  plugins: [react()],
  server: {
    host: true,
  },
})
