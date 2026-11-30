
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080', //React läuft auf Port 5173, Backend auf Port 8080.
        changeOrigin: true
      }
    }
  }
})

/**
 * import react from '@vitejs/plugin-react'
 * import { defineConfig } from 'vite'
 *
 // https://vite.dev/config/
 * export default defineConfig({
 *   plugins: [react()],
 * })
 */