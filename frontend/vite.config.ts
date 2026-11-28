import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/v1/auth': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/api/v1/repertoires': {
        target: 'http://localhost:8001',
        changeOrigin: true,
      },
      '/api/v1/training': {
        target: 'http://localhost:8002',
        changeOrigin: true,
      },
    },
  },
})
