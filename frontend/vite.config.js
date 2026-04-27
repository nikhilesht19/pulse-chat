import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: ['pulse.local'],
    hmr: false,
    proxy: {
      '/api': {
        target: 'http://backendpulseservice:8080',
        changeOrigin: true,
      },
      '/ws': {
        target: 'ws://backendpulseservice:8080',
        ws: true,
      },
    },
  },
})
