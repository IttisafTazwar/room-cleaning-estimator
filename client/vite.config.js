import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In development, requests to /api go to the local server.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})