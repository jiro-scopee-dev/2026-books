import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // Served from the bookshelf site under /book/ (shelf = storage, this = viewer).
  base: '/book/',
  plugins: [react()],
})
